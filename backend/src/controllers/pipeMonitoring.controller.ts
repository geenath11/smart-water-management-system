import type { Request, Response } from "express";

import {
  getLatestPipeMonitoringRecord,
  getAllLatestPipeMonitoringRecords,
  getPipeMonitoringHistory
} from "../services/meterData.service.js";

import {
  getPipeMetersByPipeId
} from "../services/pipeMeterRegistry.service.js";

// GET /api/pipe-monitoring
export async function getAllPipeMonitoringRecords(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const records = await getAllLatestPipeMonitoringRecords();

    res.status(200).json({
      success: true,
     count: Object.keys(records ?? {}).length,
data: records ?? {}
    });
  } catch (error) {
    console.error("Pipe monitoring retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve pipe monitoring records."
    });
  }
}

// GET /api/pipe-monitoring/:pipeId/latest
export async function getLatestPipeMonitoring(
  req: Request,
  res: Response
): Promise<void> {
  try {
   const pipeId = Array.isArray(req.params.pipeId)
  ? req.params.pipeId[0]
  : req.params.pipeId;

    const meters = getPipeMetersByPipeId(pipeId);

    if (meters.length !== 2) {
      res.status(404).json({
        success: false,
        message: `Pipe ${pipeId} was not found or does not have two monitoring meters.`
      });
      return;
    }

    const record = await getLatestPipeMonitoringRecord(pipeId);

    res.status(200).json({
      success: true,
      pipeId,
      data: record
    });
  } catch (error) {
    console.error("Latest pipe monitoring retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve the latest pipe monitoring record."
    });
  }
}

// GET /api/pipe-monitoring/:pipeId/history
export async function getPipeMonitoringHistoryRecords(
  req: Request,
  res: Response
): Promise<void> {
  try {
   const pipeId = Array.isArray(req.params.pipeId)
  ? req.params.pipeId[0]
  : req.params.pipeId;

    const meters = getPipeMetersByPipeId(pipeId);

    if (meters.length !== 2) {
      res.status(404).json({
        success: false,
        message: `Pipe ${pipeId} was not found or does not have two monitoring meters.`
      });
      return;
    }

    const rawLimit = req.query.limit;
    const limit = rawLimit === undefined ? 100 : Number(rawLimit);

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 500
    ) {
      res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 500."
      });
      return;
    }

    const history = await getPipeMonitoringHistory(pipeId, limit);

    res.status(200).json({
      success: true,
      pipeId,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error("Pipe monitoring history retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve pipe monitoring history."
    });
  }
}