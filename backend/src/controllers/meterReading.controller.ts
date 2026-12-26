
import type { Request, Response } from "express";

import {
  getLatestMeterReading,
  getAllLatestMeterReadings,
  getMeterHistory,
  getLatestInletMeterReading,
  getAllLatestInletMeterReadings,
  getInletMeterHistory
} from "../services/meterData.service.js";

import { getMeterById } from "../services/meterRegistry.service.js";

import { getInletMeterById } from "../services/inletMeterRegistry.service.js";

// GET /api/readings/latest
// Retrieve latest readings for all building and inlet meters.
export async function getAllLatestReadings(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const [
      buildingReadings,
      inletReadings
    ] = await Promise.all([
      getAllLatestMeterReadings(),
      getAllLatestInletMeterReadings()
    ]);

    res.status(200).json({
      success: true,
      data: {
        ...buildingReadings,
        ...(inletReadings ?? {})
      }
    });
  } catch (error) {
    console.error("Latest meter readings retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve latest meter readings."
    });
  }
}

// GET /api/readings/:meterId/latest
// Retrieve the latest reading of a building or inlet meter.
export async function getLatestReading(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const meterId = Array.isArray(req.params.meterId)
      ? req.params.meterId[0]
      : req.params.meterId;

    const buildingMeter = getMeterById(meterId);

    if (buildingMeter) {
      const reading = await getLatestMeterReading(meterId);

      res.status(200).json({
        success: true,
        meter: buildingMeter,
        data: reading
      });

      return;
    }

    const inletMeter = getInletMeterById(meterId);

    if (inletMeter) {
      const reading = await getLatestInletMeterReading(meterId);

      res.status(200).json({
        success: true,
        meter: inletMeter,
        data: reading
      });

      return;
    }

    res.status(404).json({
      success: false,
      message: `Meter ${meterId} was not found.`
    });
  } catch (error) {
    console.error("Latest meter reading retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve the latest meter reading."
    });
  }
}

// GET /api/readings/:meterId/history
// Retrieve historical readings of a building or inlet meter.
export async function getReadingHistory(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const meterId = Array.isArray(req.params.meterId)
      ? req.params.meterId[0]
      : req.params.meterId;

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

    const buildingMeter = getMeterById(meterId);

    if (buildingMeter) {
      const history = await getMeterHistory(
        meterId,
        parsedLimit
      );

      res.status(200).json({
        success: true,
        meter: buildingMeter,
        meterId,
        count: history.length,
        data: history
      });

      return;
    }

    const inletMeter = getInletMeterById(meterId);

    if (inletMeter) {
      const history = await getInletMeterHistory(
        meterId,
        parsedLimit
      );

      res.status(200).json({
        success: true,
        meter: inletMeter,
        meterId,
        count: history.length,
        data: history
      });

      return;
    }

    res.status(404).json({
      success: false,
      message: `Meter ${meterId} was not found.`
    });
  }catch (error) {
    console.error("Meter history retrieval error:", error);

    res.status(500).json({
      success: false,
      message: error instanceof Error
        ? error.message
        : String(error)
    });
  }

}
