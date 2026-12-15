
import { Request, Response } from "express";

import {
  getAllBuildings,
  getBuildingById,
  getBuildingByMeterId,
  getBuildingsByTankId
} from "../services/buildingRegistry.service.js";

// GET /api/buildings
export function getBuildings(
  _req: Request,
  res: Response
): void {
  const buildings = getAllBuildings();

  res.status(200).json({
    success: true,
    count: buildings.length,
    data: buildings
  });
}

// GET /api/buildings/:buildingId
export function getBuilding(
  req: Request,
  res: Response
): void {
  const buildingId = Array.isArray(req.params.buildingId)
  ? req.params.buildingId[0]
  : req.params.buildingId;

  const building = getBuildingById(buildingId);

  if (!building) {
    res.status(404).json({
      success: false,
      message: `Building ${buildingId} was not found.`
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: building
  });
}

// GET /api/buildings/meter/:meterId
export function getBuildingByMeter(
  req: Request,
  res: Response
): void {
  const meterId = Array.isArray(req.params.meterId)
  ? req.params.meterId[0]
  : req.params.meterId;

  const building = getBuildingByMeterId(meterId);

  if (!building) {
    res.status(404).json({
      success: false,
      message: `Meter ${meterId} was not found.`
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: building
  });
}

// GET /api/tanks/:tankId/buildings
export function getTankBuildings(
  req: Request,
  res: Response
): void {
  const tankId = Array.isArray(req.params.tankId)
  ? req.params.tankId[0]
  : req.params.tankId;

  const buildings = getBuildingsByTankId(tankId);

  if (buildings.length === 0) {
    res.status(404).json({
      success: false,
      message: `No buildings found for tank ${tankId}.`
    });
    return;
  }

  res.status(200).json({
    success: true,
    count: buildings.length,
    data: buildings
  });
}
