
import { readFileSync, readdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  pipeNetworkSchema,
  type PipeNetwork
} from "../validators/pipeNetwork.validator.js";

import {
  getAllBuildings,
  getBuildingsByTankId
} from "./buildingRegistry.service.js";

// --------------------------------------------------
// CONFIGURATION LOADING
// --------------------------------------------------

const currentDirectory = dirname(fileURLToPath(import.meta.url));

const configDirectory = resolve(
  currentDirectory,
  "../config/pipeNetworks"
);

const configurationFiles = readdirSync(configDirectory)
  .filter(file => file.toLowerCase().endsWith(".json"))
  .sort();

if (configurationFiles.length === 0) {
  throw new Error("No pipe network configuration files found.");
}

export const pipeNetworks: PipeNetwork[] = configurationFiles.map(file => {
  const configPath = resolve(configDirectory, file);

  const rawConfiguration: unknown = JSON.parse(
    readFileSync(configPath, "utf-8")
  );

  const network = pipeNetworkSchema.parse(rawConfiguration);

  console.log(
    `[Pipe Network Registry] Loaded ${network.networkId} from ${file}.`
  );

  return network;
});

// --------------------------------------------------
// GLOBAL ID REGISTRIES
// --------------------------------------------------

const networksByTankId = new Map<string, PipeNetwork>();
const networksByNodeId = new Map<string, PipeNetwork>();
const networksByPipeId = new Map<string, PipeNetwork>();

const nodesById = new Map<string, PipeNetwork["nodes"][number]>();
const pipesById = new Map<string, PipeNetwork["pipes"][number]>();

const allNetworkNodes: PipeNetwork["nodes"] = [];
const allNetworkPipes: PipeNetwork["pipes"] = [];

const networkIds = new Set<string>();
const nodeIds = new Set<string>();
const pipeIds = new Set<string>();
const valveIds = new Set<string>();
const pipeMeterIds = new Set<string>();

const allBuildings = getAllBuildings();

const allBuildingMeterIds = new Set(
  allBuildings.map(building => building.meterId)
);

// --------------------------------------------------
// VALIDATE NETWORK REFERENCES
// --------------------------------------------------

for (const network of pipeNetworks) {
  // Network IDs must be globally unique.
  if (networkIds.has(network.networkId)) {
    throw new Error(
      `Duplicate network ID: ${network.networkId}`
    );
  }

  networkIds.add(network.networkId);

  // Only one network is allowed per tank.
  if (networksByTankId.has(network.tankId)) {
    throw new Error(
      `Duplicate pipe network for tank: ${network.tankId}`
    );
  }

  networksByTankId.set(network.tankId, network);

  const registeredBuildings = getBuildingsByTankId(network.tankId);

  const registeredBuildingsById = new Map(
    registeredBuildings.map(building => [
      building.buildingId,
      building
    ])
  );

  const connectedBuildingIds = new Set<string>();

  // Validate network nodes and building connections.
  for (const node of network.nodes) {
    if (nodeIds.has(node.nodeId)) {
      throw new Error(
        `Duplicate node ID across networks: ${node.nodeId}`
      );
    }

    nodeIds.add(node.nodeId);
    nodesById.set(node.nodeId, node);
    networksByNodeId.set(node.nodeId, network);
    allNetworkNodes.push(node);

    if (node.nodeType !== "building_connection") {
      continue;
    }

    const buildingId = node.buildingId;

    if (!buildingId) {
      throw new Error(
        `Building connection node ${node.nodeId} has no building ID.`
      );
    }

    const building = registeredBuildingsById.get(buildingId);

    if (!building) {
      throw new Error(
        `Pipe network ${network.networkId} references ` +
        `unknown building: ${buildingId}`
      );
    }

    if (building.meterId !== node.meterId) {
      throw new Error(
        `Meter mismatch for ${buildingId}. ` +
        `Expected ${building.meterId}, received ${node.meterId}.`
      );
    }

    if (connectedBuildingIds.has(buildingId)) {
      throw new Error(
        `Duplicate building connection: ${buildingId}`
      );
    }

    connectedBuildingIds.add(buildingId);
  }

  // Every building assigned to this tank must be connected.
  for (const building of registeredBuildings) {
    if (!connectedBuildingIds.has(building.buildingId)) {
      throw new Error(
        `Building ${building.buildingId} has no pipe ` +
        `network connection in ${network.networkId}.`
      );
    }
  }

  // Validate pipes, valves and monitoring meters.
  for (const pipe of network.pipes) {
    if (pipeIds.has(pipe.pipeId)) {
      throw new Error(
        `Duplicate pipe ID across networks: ${pipe.pipeId}`
      );
    }

    pipeIds.add(pipe.pipeId);
    pipesById.set(pipe.pipeId, pipe);
    networksByPipeId.set(pipe.pipeId, network);
    allNetworkPipes.push(pipe);

    if (pipe.valveId) {
      if (valveIds.has(pipe.valveId)) {
        throw new Error(
          `Duplicate valve ID across networks: ${pipe.valveId}`
        );
      }

      valveIds.add(pipe.valveId);
    }

    for (const meterId of [
      pipe.startMeterId,
      pipe.endMeterId
    ]) {
      if (!meterId) {
        continue;
      }

      if (pipeMeterIds.has(meterId)) {
        throw new Error(
          `Duplicate pipe monitoring meter ID: ${meterId}`
        );
      }

      if (allBuildingMeterIds.has(meterId)) {
        throw new Error(
          `Pipe monitoring meter ${meterId} conflicts ` +
          `with a building meter ID.`
        );
      }

      pipeMeterIds.add(meterId);
    }
  }
}

// --------------------------------------------------
// ENSURE EVERY BUILDING TANK HAS A NETWORK
// --------------------------------------------------

const registeredTankIds = new Set(
  allBuildings.map(building => building.tankId)
);

for (const tankId of registeredTankIds) {
  if (!networksByTankId.has(tankId)) {
    throw new Error(
      `No pipe network configuration found for tank: ${tankId}`
    );
  }
}

// --------------------------------------------------
// BACKWARD COMPATIBILITY
// --------------------------------------------------

// Existing code importing pipeNetwork will continue
// receiving the TANK_01 configuration.

const defaultNetwork = networksByTankId.get("TANK_01");

if (!defaultNetwork) {
  throw new Error(
    "TANK_01 pipe network configuration was not found."
  );
}

export const pipeNetwork: PipeNetwork = defaultNetwork;

// --------------------------------------------------
// NETWORK LOOKUPS
// --------------------------------------------------

export function getAllPipeNetworks(): PipeNetwork[] {
  return pipeNetworks;
}

export function getPipeNetworkByTankId(
  tankId: string
): PipeNetwork | undefined {
  return networksByTankId.get(tankId);
}

export function getPipeNetworkByPipeId(
  pipeId: string
): PipeNetwork | undefined {
  return networksByPipeId.get(pipeId);
}

export function getPipeNetworkByNodeId(
  nodeId: string
): PipeNetwork | undefined {
  return networksByNodeId.get(nodeId);
}

// --------------------------------------------------
// NODE LOOKUPS
// --------------------------------------------------

export function getAllNetworkNodes() {
  return allNetworkNodes;
}

export function getNodeById(nodeId: string) {
  return nodesById.get(nodeId);
}

// --------------------------------------------------
// PIPE LOOKUPS
// --------------------------------------------------

export function getAllPipes() {
  return allNetworkPipes;
}

export function getPipeById(pipeId: string) {
  return pipesById.get(pipeId);
}

export function getPipesByNodeId(nodeId: string) {
  return allNetworkPipes.filter(
    pipe =>
      pipe.fromNodeId === nodeId ||
      pipe.toNodeId === nodeId
  );
}

export function getOutgoingPipesByNodeId(nodeId: string) {
  return allNetworkPipes.filter(
    pipe => pipe.fromNodeId === nodeId
  );
}

export function getIncomingPipesByNodeId(nodeId: string) {
  return allNetworkPipes.filter(
    pipe => pipe.toNodeId === nodeId
  );
}

// --------------------------------------------------
// BUILDING CONNECTION LOOKUPS
// --------------------------------------------------

export function getBuildingConnections() {
  return allNetworkNodes.filter(
    node => node.nodeType === "building_connection"
  );
}

export function getBuildingConnectionById(buildingId: string) {
  return getBuildingConnections().find(
    node => node.buildingId === buildingId
  );
}

export function getBuildingConnectionByMeterId(meterId: string) {
  return getBuildingConnections().find(
    node => node.meterId === meterId
  );
}

// --------------------------------------------------
// PIPE MONITORING METER LOOKUPS
// --------------------------------------------------

export function getPipeMonitoringMeters() {
  return allNetworkPipes.flatMap(pipe => {
    if (!pipe.startMeterId || !pipe.endMeterId) {
      return [];
    }

    return [
      {
        meterId: pipe.startMeterId,
        pipeId: pipe.pipeId,
        position: "start" as const
      },
      {
        meterId: pipe.endMeterId,
        pipeId: pipe.pipeId,
        position: "end" as const
      }
    ];
  });
}

export function getPipeByMonitoringMeterId(meterId: string) {
  return allNetworkPipes.find(
    pipe =>
      pipe.startMeterId === meterId ||
      pipe.endMeterId === meterId
  );
}
