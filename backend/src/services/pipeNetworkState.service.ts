
import {
  getAllPipes,
  getAllPipeNetworks,
  getBuildingConnections,
  getBuildingConnectionById,
  getPipeById,
  getPipeNetworkByTankId,
  getPipeNetworkByNodeId,
  getPipeNetworkByPipeId,
  getOutgoingPipesByNodeId
} from "./pipeNetworkRegistry.service.js";

// --------------------------------------------------
// TYPES
// --------------------------------------------------

export type ValveStatus = "open" | "closed";

// --------------------------------------------------
// VALVE STATE REGISTRY
// --------------------------------------------------

// Store the operational state of every configured valve.
// Each valve ID must be globally unique.
const valveStates = new Map<string, ValveStatus>();

// Initialize all configured valves as open.
for (const pipe of getAllPipes()) {
  if (pipe.valveId && !valveStates.has(pipe.valveId)) {
    valveStates.set(pipe.valveId, "open");
  }
}

// --------------------------------------------------
// VALVE OPERATIONS
// --------------------------------------------------

export function getAllValveStates() {
  return Array.from(valveStates.entries()).map(
    ([valveId, status]) => ({
      valveId,
      status
    })
  );
}

export function getValveState(valveId: string) {
  return valveStates.get(valveId);
}

export function setValveState(
  valveId: string,
  status: ValveStatus
) {
  if (!valveStates.has(valveId)) {
    throw new Error(`Unknown valve: ${valveId}`);
  }

  valveStates.set(valveId, status);

  return {
    valveId,
    status
  };
}

// --------------------------------------------------
// PIPE OPERATIONS
// --------------------------------------------------

// Check whether a pipe is open for water flow.
export function isPipeOpen(pipeId: string): boolean {
  const pipe = getPipeById(pipeId);

  if (!pipe) {
    throw new Error(`Unknown pipe: ${pipeId}`);
  }

  if (!pipe.valveId) {
    return true;
  }

  return valveStates.get(pipe.valveId) === "open";
}

// --------------------------------------------------
// NETWORK REACHABILITY
// --------------------------------------------------

// Calculate reachable nodes within ONE tank network.
// Networks must never share a reachability traversal.
function getReachableNodeIds(tankId: string): Set<string> {
  const network = getPipeNetworkByTankId(tankId);

  if (!network) {
    throw new Error(
      `Pipe network not found for tank: ${tankId}`
    );
  }

  const tankOutlet = network.nodes.find(
    node => node.nodeType === "tank_outlet"
  );

  if (!tankOutlet) {
    throw new Error(
      `Tank outlet not found in network: ${network.networkId}`
    );
  }

  const visited = new Set<string>();
  const queue: string[] = [tankOutlet.nodeId];

  // Only traverse pipes belonging to this network.
  const networkPipeIds = new Set(
    network.pipes.map(pipe => pipe.pipeId)
  );

  while (queue.length > 0) {
    const currentNodeId = queue.shift()!;

    if (visited.has(currentNodeId)) {
      continue;
    }

    visited.add(currentNodeId);

    const outgoingPipes = getOutgoingPipesByNodeId(
      currentNodeId
    );

    for (const pipe of outgoingPipes) {
      // Prevent traversal into another network.
      if (!networkPipeIds.has(pipe.pipeId)) {
        continue;
      }

      if (!isPipeOpen(pipe.pipeId)) {
        continue;
      }

      if (!visited.has(pipe.toNodeId)) {
        queue.push(pipe.toNodeId);
      }
    }
  }

  return visited;
}

// --------------------------------------------------
// BUILDING SUPPLY STATUS
// --------------------------------------------------

// Return whether a particular building can receive water.
export function getBuildingSupplyStatus(buildingId: string) {
  const connection = getBuildingConnectionById(buildingId);

  if (!connection) {
    throw new Error(
      `Building connection not found: ${buildingId}`
    );
  }

  const network = getPipeNetworkByNodeId(
    connection.nodeId
  );

  if (!network) {
    throw new Error(
      `Network not found for building: ${buildingId}`
    );
  }

  const reachableNodes = getReachableNodeIds(
    network.tankId
  );

  return {
    buildingId,
    tankId: network.tankId,
    networkId: network.networkId,
    nodeId: connection.nodeId,
    meterId: connection.meterId,
    hasSupply: reachableNodes.has(connection.nodeId)
  };
}

// --------------------------------------------------
// ALL BUILDING SUPPLY STATUSES
// --------------------------------------------------

export function getAllBuildingSupplyStatuses() {
  // Calculate reachability independently for every network.
  const reachableByTankId = new Map<string, Set<string>>();

  for (const network of getAllPipeNetworks()) {
    reachableByTankId.set(
      network.tankId,
      getReachableNodeIds(network.tankId)
    );
  }

  return getBuildingConnections().map(connection => {
    const network = getPipeNetworkByNodeId(
      connection.nodeId
    );

    if (!network) {
      throw new Error(
        `Network not found for building node: ${connection.nodeId}`
      );
    }

    const reachableNodes = reachableByTankId.get(
      network.tankId
    );

    return {
      buildingId: connection.buildingId,
      tankId: network.tankId,
      networkId: network.networkId,
      nodeId: connection.nodeId,
      meterId: connection.meterId,
      hasSupply: reachableNodes?.has(connection.nodeId) ?? false
    };
  });
}

// --------------------------------------------------
// PIPE OPERATIONAL STATUS
// --------------------------------------------------

export function getPipeOperationalStatus(pipeId: string) {
  const pipe = getPipeById(pipeId);

  if (!pipe) {
    throw new Error(`Unknown pipe: ${pipeId}`);
  }

  const network = getPipeNetworkByPipeId(pipeId);

  if (!network) {
    throw new Error(
      `Network not found for pipe: ${pipeId}`
    );
  }

  const reachableNodes = getReachableNodeIds(
    network.tankId
  );

  const valveStatus = pipe.valveId
    ? valveStates.get(pipe.valveId)
    : undefined;

  const upstreamAvailable = reachableNodes.has(
    pipe.fromNodeId
  );

  const downstreamAvailable =
    upstreamAvailable && isPipeOpen(pipeId);

  return {
    pipeId: pipe.pipeId,
    tankId: network.tankId,
    networkId: network.networkId,
    pipeType: pipe.pipeType,
    valveId: pipe.valveId ?? null,
    valveStatus: valveStatus ?? null,
    upstreamAvailable,
    downstreamAvailable,
    isOperational: downstreamAvailable
  };
}

// --------------------------------------------------
// COMPLETE NETWORK OPERATIONAL STATUS
// --------------------------------------------------

export function getNetworkOperationalStatus() {
  const networks = getAllPipeNetworks();

  const networkStatuses = networks.map(network => {
    const reachableNodes = getReachableNodeIds(
      network.tankId
    );

    const networkBuildings = getBuildingConnections()
      .filter(connection => {
        const connectionNetwork = getPipeNetworkByNodeId(
          connection.nodeId
        );

        return connectionNetwork?.tankId === network.tankId;
      })
      .map(connection => ({
        buildingId: connection.buildingId,
        tankId: network.tankId,
        nodeId: connection.nodeId,
        meterId: connection.meterId,
        hasSupply: reachableNodes.has(connection.nodeId)
      }));

    const networkPipes = network.pipes.map(pipe => {
      const valveStatus = pipe.valveId
        ? valveStates.get(pipe.valveId)
        : undefined;

      const upstreamAvailable = reachableNodes.has(
        pipe.fromNodeId
      );

      const downstreamAvailable =
        upstreamAvailable && isPipeOpen(pipe.pipeId);

      return {
        pipeId: pipe.pipeId,
        tankId: network.tankId,
        pipeType: pipe.pipeType,
        valveId: pipe.valveId ?? null,
        valveStatus: valveStatus ?? null,
        upstreamAvailable,
        downstreamAvailable,
        isOperational: downstreamAvailable
      };
    });

    const suppliedBuildings = networkBuildings.filter(
      building => building.hasSupply
    ).length;

    return {
      networkId: network.networkId,
      tankId: network.tankId,
      networkType: network.networkType,
      pipes: networkPipes,
      buildings: networkBuildings,
      summary: {
        totalPipes: networkPipes.length,
        operationalPipes: networkPipes.filter(
          pipe => pipe.isOperational
        ).length,
        totalBuildings: networkBuildings.length,
        suppliedBuildings,
        isolatedBuildings:
          networkBuildings.length - suppliedBuildings
      }
    };
  });

  const allPipes = networkStatuses.flatMap(
    network => network.pipes
  );

  const allBuildings = networkStatuses.flatMap(
    network => network.buildings
  );

  const suppliedBuildings = allBuildings.filter(
    building => building.hasSupply
  ).length;

  return {
    networkId: "MULTI_NETWORK",
    tankId: null,
    valves: getAllValveStates(),
    networks: networkStatuses,
    pipes: allPipes,
    buildings: allBuildings,
    summary: {
      totalNetworks: networkStatuses.length,
      totalPipes: allPipes.length,
      operationalPipes: allPipes.filter(
        pipe => pipe.isOperational
      ).length,
      totalBuildings: allBuildings.length,
      suppliedBuildings,
      isolatedBuildings:
        allBuildings.length - suppliedBuildings
    }
  };
}
