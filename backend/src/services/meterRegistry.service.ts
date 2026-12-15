
import {
  getAllBuildings,
  getBuildingByMeterId
} from "./buildingRegistry.service.js";

import type { Building } from "./buildingRegistry.service.js";

export interface MeterInfo {
  meterId: string;
  buildingId: string;
  buildingName: string;
  tankId: string;
  category: string;
  dataSource: "physical" | "simulated";
  isActive: boolean;
}

// Convert each building into its corresponding meter.
function buildingToMeter(building: Building): MeterInfo {
  return {
    meterId: building.meterId,
    buildingId: building.buildingId,
    buildingName: building.buildingName,
    tankId: building.tankId,
    category: building.category,
    dataSource: building.dataSource,
    isActive: building.isActive
  };
}

// Retrieve all registered meters.
export function getAllMeters(): MeterInfo[] {
  return getAllBuildings().map(buildingToMeter);
}

// Retrieve a meter using its meter ID.
export function getMeterById(
  meterId: string
): MeterInfo | undefined {
  const building = getBuildingByMeterId(meterId);

  if (!building) {
    return undefined;
  }

  return buildingToMeter(building);
}

// Retrieve all meters belonging to a tank.
export function getMetersByTankId(
  tankId: string
): MeterInfo[] {
  return getAllMeters().filter(
    meter => meter.tankId === tankId
  );
}

// Retrieve meters using their data source.
export function getMetersByDataSource(
  dataSource: "physical" | "simulated"
): MeterInfo[] {
  return getAllMeters().filter(
    meter => meter.dataSource === dataSource
  );
}
