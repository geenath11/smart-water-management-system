
import type { Request, Response } from "express";

import {
  getLatestMeterReading,
  getAllLatestMeterReadings,
  getMeterHistory
} from "../services/meterData.service.js";

import { getMeterById } from "../services/meterRegistry.service.js";

// GET /api/readings/latest
export async function getAllLatestReadings(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const readings = await getAllLatestMeterReadings();

    res.status(200).json({
      success: true,
      data: readings
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve latest meter readings."
    });
  }
}

// GET /api/readings/:meterId/latest
export async function getLatestReading(
  req: Request,
  res: Response
): Promise<void> {
  try {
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

    const reading = await getLatestMeterReading(meterId);

    res.status(200).json({
      success: true,
      meter,
      data: reading
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve the latest meter reading."
    });
  }
}

// GET /api/readings/:meterId/history
export async function getReadingHistory(
  req: Request,
  res: Response
): Promise<void> {
  try {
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

    const rawLimit = req.query.limit;
    const parsedLimit = rawLimit === undefined
      ? 100
      : Number(rawLimit);

    if (
      !Number.isInteger(parsedLimit) ||
      parsedLimit < 1 ||
      parsedLimit > 500
    ) {
      res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 500."
      });
      return;
    }

    const history = await getMeterHistory(
      meterId,
      parsedLimit
    );

    res.status(200).json({
      success: true,
      meterId,
      count: history.length,
      data: history
    });
  } 
   catch (error) {
    console.error("Meter history retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve meter history."
    });
  }

}
