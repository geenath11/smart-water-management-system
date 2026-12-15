
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import {
  buildingRegistrySchema
} from "../validators/buildingRegistry.validator.js";

// Resolve the buildings.json file location.
const currentDirectory = dirname(fileURLToPath(import.meta.url));

const configPath = resolve(
  currentDirectory,
  "../config/buildings.json"
);

// Read and parse the JSON configuration.
const rawConfiguration: unknown = JSON.parse(
  readFileSync(configPath, "utf-8")
);

// Validate the configuration.
export const buildingRegistry =
  buildingRegistrySchema.parse(rawConfiguration);

// Create reusable types.
export type Building = (typeof buildingRegistry.buildings)[number];

// Create lookup maps for faster access.
const buildingsById = new Map<string, Building>(
  buildingRegistry.buildings.map((building) => [
    building.buildingId,
    building
  ])
);

const buildingsByMeterId = new Map<string, Building>(
  buildingRegistry.buildings.map((building) => [
    building.meterId,
    building
  ])
);

// Return all registered buildings.
export function getAllBuildings(): Building[] {
  return buildingRegistry.buildings;
}

// Find a building using its building ID.
export function getBuildingById(
  buildingId: string
): Building | undefined {
  return buildingsById.get(buildingId);
}

// Find a building using its meter ID.
export function getBuildingByMeterId(
  meterId: string
): Building | undefined {
  return buildingsByMeterId.get(meterId);
}

// Return all buildings connected to a particular tank.
export function getBuildingsByTankId(
  tankId: string
): Building[] {
  return buildingRegistry.buildings.filter(
    (building) => building.tankId === tankId
  );
}

// Return the main tank configuration.
export function getMainTank() {
  return buildingRegistry.mainTank;
}

// Return simulation configuration.
export function getSimulationConfig() {
  return buildingRegistry.simulation;
}
