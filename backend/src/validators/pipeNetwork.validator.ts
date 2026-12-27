
import { z } from "zod";

// --------------------------------------------------
// NODE SCHEMA
// --------------------------------------------------

const nodeSchema = z.object({
  nodeId: z.string().min(1),

  nodeType: z.enum([
    "tank_outlet",
    "junction",
    "building_connection"
  ]),

  buildingId: z.string().min(1).optional(),
  meterId: z.string().min(1).optional()
});

// --------------------------------------------------
// PIPE SCHEMA
// --------------------------------------------------

const pipeSchema = z.object({
  pipeId: z.string().min(1),

  fromNodeId: z.string().min(1),
  toNodeId: z.string().min(1),

  pipeType: z.enum([
    "main",
    "branch",
    "service"
  ]),

  startMeterId: z.string().min(1).optional(),
  endMeterId: z.string().min(1).optional(),

  valveId: z.string().min(1).optional()
});

// --------------------------------------------------
// PIPE NETWORK SCHEMA
// --------------------------------------------------

export const pipeNetworkSchema = z.object({
  networkId: z.string().min(1),
  tankId: z.string().min(1),
  networkType: z.literal("radial"),
  description: z.string().min(1),

  nodes: z.array(nodeSchema).min(1),
  pipes: z.array(pipeSchema).min(1)

}).superRefine((network, ctx) => {

  // --------------------------------------------------
  // 1. DUPLICATE ID VALIDATION
  // --------------------------------------------------

  const nodeIds = network.nodes.map(node => node.nodeId);
  const pipeIds = network.pipes.map(pipe => pipe.pipeId);

  if (new Set(nodeIds).size !== nodeIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["nodes"],
      message: "Duplicate node IDs detected."
    });
  }

  if (new Set(pipeIds).size !== pipeIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["pipes"],
      message: "Duplicate pipe IDs detected."
    });
  }

  const nodesById = new Map(
    network.nodes.map(node => [node.nodeId, node])
  );

  // --------------------------------------------------
  // 2. NODE VALIDATION
  // --------------------------------------------------

  network.nodes.forEach((node, index) => {

    // Building connections must have building and meter IDs.
    if (
      node.nodeType === "building_connection" &&
      (!node.buildingId || !node.meterId)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["nodes", index],
        message:
          "Building connections must define buildingId and meterId."
      });
    }

    // Other node types must not have building or meter IDs.
    if (
      node.nodeType !== "building_connection" &&
      (node.buildingId || node.meterId)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["nodes", index],
        message:
          "Only building connection nodes can define buildingId and meterId."
      });
    }
  });

  // --------------------------------------------------
  // 3. GRAPH INITIALIZATION
  // --------------------------------------------------

  const incomingCount = new Map<string, number>();
  const outgoing = new Map<string, string[]>();

  network.nodes.forEach(node => {
    incomingCount.set(node.nodeId, 0);
    outgoing.set(node.nodeId, []);
  });

  // --------------------------------------------------
  // 4. PIPE CONNECTION VALIDATION
  // --------------------------------------------------

  network.pipes.forEach((pipe, index) => {

    const fromNode = nodesById.get(pipe.fromNodeId);
    const toNode = nodesById.get(pipe.toNodeId);

    if (!fromNode) {
      ctx.addIssue({
        code: "custom",
        path: ["pipes", index, "fromNodeId"],
        message: `Unknown source node: ${pipe.fromNodeId}`
      });
    }

    if (!toNode) {
      ctx.addIssue({
        code: "custom",
        path: ["pipes", index, "toNodeId"],
        message: `Unknown destination node: ${pipe.toNodeId}`
      });
    }

    if (pipe.fromNodeId === pipe.toNodeId) {
      ctx.addIssue({
        code: "custom",
        path: ["pipes", index],
        message: "A pipe cannot connect a node to itself."
      });
    }

    // Validate pipe type against connected node types.
    if (fromNode && toNode) {

      const validConnection =
        (
          pipe.pipeType === "main" &&
          fromNode.nodeType === "tank_outlet" &&
          toNode.nodeType === "junction"
        ) ||
        (
          pipe.pipeType === "branch" &&
          fromNode.nodeType === "junction" &&
          toNode.nodeType === "junction"
        ) ||
        (
          pipe.pipeType === "service" &&
          fromNode.nodeType === "junction" &&
          toNode.nodeType === "building_connection"
        );

      if (!validConnection) {
        ctx.addIssue({
          code: "custom",
          path: ["pipes", index, "pipeType"],
          message:
            `Invalid ${pipe.pipeType} pipe connection: ${fromNode.nodeType} -> ${toNode.nodeType}.`
        });
      }
    }

    // Collect valid graph connections.
    if (fromNode && toNode && pipe.fromNodeId !== pipe.toNodeId) {

      incomingCount.set(
        pipe.toNodeId,
        (incomingCount.get(pipe.toNodeId) ?? 0) + 1
      );

      outgoing.get(pipe.fromNodeId)?.push(pipe.toNodeId);
    }

    // Pipe monitoring meters must be defined as a pair.
    if (
      Boolean(pipe.startMeterId) !== Boolean(pipe.endMeterId)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["pipes", index],
        message:
          "A pipe must define both startMeterId and endMeterId, or neither."
      });
    }
  });

  // --------------------------------------------------
  // 5. TANK OUTLET VALIDATION
  // --------------------------------------------------

  const tankOutlets = network.nodes.filter(
    node => node.nodeType === "tank_outlet"
  );

  if (tankOutlets.length !== 1) {
    ctx.addIssue({
      code: "custom",
      path: ["nodes"],
      message:
        `A radial network must have exactly one tank outlet. Found ${tankOutlets.length}.`
    });
  }

  // --------------------------------------------------
  // 6. RADIAL TREE VALIDATION
  // --------------------------------------------------

  if (tankOutlets.length === 1) {

    const rootId = tankOutlets[0].nodeId;

    // Tank outlet must not have an incoming pipe.
    if ((incomingCount.get(rootId) ?? 0) !== 0) {
      ctx.addIssue({
        code: "custom",
        path: ["nodes"],
        message: "The tank outlet cannot have an incoming pipe."
      });
    }

    // Every other node must have exactly one incoming pipe.
    network.nodes.forEach(node => {

      if (node.nodeId === rootId) return;

      const count = incomingCount.get(node.nodeId) ?? 0;

      if (count !== 1) {
        ctx.addIssue({
          code: "custom",
          path: ["nodes"],
          message:
            `Node ${node.nodeId} must have exactly one incoming pipe. Found ${count}.`
        });
      }
    });

    // Traverse the network using depth-first search.
    const visited = new Set<string>();
    const stack = [rootId];

    while (stack.length > 0) {

      const currentNodeId = stack.pop()!;

      if (visited.has(currentNodeId)) continue;

      visited.add(currentNodeId);

      for (const nextNodeId of outgoing.get(currentNodeId) ?? []) {
        stack.push(nextNodeId);
      }
    }

    // Detect disconnected nodes.
    network.nodes.forEach(node => {

      if (!visited.has(node.nodeId)) {
        ctx.addIssue({
          code: "custom",
          path: ["nodes"],
          message:
            `Node ${node.nodeId} is disconnected from the tank outlet.`
        });
      }
    });
  }

  // --------------------------------------------------
  // 7. PIPE MONITORING METER VALIDATION
  // --------------------------------------------------

  const pipeMeterIds = network.pipes.flatMap(pipe => [
    pipe.startMeterId,
    pipe.endMeterId
  ]).filter((id): id is string => Boolean(id));

  if (new Set(pipeMeterIds).size !== pipeMeterIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["pipes"],
      message: "Duplicate pipe monitoring meter IDs detected."
    });
  }

  // Pipe monitoring meters must not duplicate building meter IDs.
  const buildingMeterIds = new Set(
    network.nodes
      .filter(node => node.nodeType === "building_connection")
      .map(node => node.meterId)
      .filter((id): id is string => Boolean(id))
  );

  pipeMeterIds.forEach((meterId, index) => {
    if (buildingMeterIds.has(meterId)) {
      ctx.addIssue({
        code: "custom",
        path: ["pipes"],
        message:
          `Pipe monitoring meter ID ${meterId} conflicts with a building meter ID.`
      });
    }
  });

});

// --------------------------------------------------
// EXPORTED TYPES
// --------------------------------------------------

export type PipeNetwork = z.infer<typeof pipeNetworkSchema>;

export type PipeNetworkNode = PipeNetwork["nodes"][number];

export type PipeNetworkPipe = PipeNetwork["pipes"][number];
