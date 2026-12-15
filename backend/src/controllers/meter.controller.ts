
import type { Request, Response } from "express";

import {
  getAllMeters,
  getMeterById,
  getMetersByTankId,
  getMetersByDataSource
} from "../services/meterRegistry.service.js";

export function getMeters(_req: Request, res: Response): void {
  const meters = getAllMeters();

  res.status(200).json({
    success: true,
    count: meters.length,
    data: meters
  });
}

export function getMeter(req: Request, res: Response): void {
  const meterId = Array.isArray(req.params.meterId)
    ? req.params.meterId[0]
    : req.params.meterId;

  const meter = getMeterById(meterId);

  if (!meter) {
    res.status(404).json({
      success: false,
      message: `Meter ${meterId} was not found.`
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: meter
  });
}

export function getTankMeters(req: Request, res: Response): void {
  const tankId = Array.isArray(req.params.tankId)
    ? req.params.tankId[0]
    : req.params.tankId;

  const meters = getMetersByTankId(tankId);

  res.status(200).json({
    success: true,
    count: meters.length,
    data: meters
  });
}


export function getMetersBySource(
  req: Request,
  res: Response
): void {
  const source = Array.isArray(req.params.source)
    ? req.params.source[0]
    : req.params.source;

  if (source !== "physical" && source !== "simulated") {
    res.status(400).json({
      success: false,
      message: "Source must be physical or simulated."
    });
    return;
  }

  const meters = getMetersByDataSource(source);

  res.status(200).json({
    success: true,
    dataSource: source,
    count: meters.length,
    data: meters
  });
}
