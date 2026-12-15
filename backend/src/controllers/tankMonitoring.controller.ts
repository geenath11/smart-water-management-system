
import type { Request, Response } from "express";

import {
  getTankSummary,
  getAllTankSummaries
} from "../services/tankMonitoring.service.js";

// GET /api/tanks/monitoring
export async function getAllTankMonitoring(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const summaries = await getAllTankSummaries();

    res.status(200).json({
      success: true,
      count: summaries.length,
      data: summaries
    });
  } catch (error) {
    console.error("Tank monitoring retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve tank monitoring data."
    });
  }
}

// GET /api/tanks/monitoring/:tankId
export async function getTankMonitoring(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const tankId = Array.isArray(req.params.tankId)
      ? req.params.tankId[0]
      : req.params.tankId;

    const summary = await getTankSummary(tankId);

    if (!summary) {
      res.status(404).json({
        success: false,
        message: `Tank ${tankId} was not found.`
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error("Tank monitoring retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve tank monitoring data."
    });
  }
}
