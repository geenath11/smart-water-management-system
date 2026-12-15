
import type { Request, Response } from "express";
import {
  initializeTankLevel,
  getTankLevelEstimate,
  setTankCapacity,
  migrateTankLevelBaseline
} from "../services/tankLevel.service.js";
// POST /api/tanks/:tankId/level/initialize
export async function initializeTankLevelController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const tankId = req.params.tankId;

    if (typeof tankId !== "string" || !tankId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid tank ID."
      });
      return;
    }

    const { initialLevelPercentage } = req.body;

    if (
      typeof initialLevelPercentage !== "number" ||
      !Number.isFinite(initialLevelPercentage) ||
      initialLevelPercentage < 0 ||
      initialLevelPercentage > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Initial level percentage must be between 0 and 100."
      });
      return;
    }

    const config = await initializeTankLevel(
      tankId,
      initialLevelPercentage
    );

    res.status(201).json({
      success: true,
      message: "Tank level initialized successfully.",
      data: config
    });

  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    if (message.includes("already initialized")) {
      res.status(409).json({
        success: false,
        message
      });
      return;
    }

    if (
      message.includes("No registered meters") ||
      message.includes("Valid consumption reading unavailable") ||
      message.includes("No meter readings")
    ) {
      res.status(400).json({
        success: false,
        message
      });
      return;
    }

    console.error("Tank initialization error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to initialize tank level."
    });
  }
}

// GET /api/tanks/:tankId/level
export async function getTankLevelController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const tankId = req.params.tankId;

    if (typeof tankId !== "string" || !tankId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid tank ID."
      });
      return;
    }

    const estimate = await getTankLevelEstimate(tankId);

    if (!estimate) {
      res.status(404).json({
        success: false,
        message: "Tank level configuration not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: estimate
    });

  } catch (error) {
    console.error("Tank level retrieval error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve tank level."
    });
  }
}

// PUT /api/tanks/:tankId/level/capacity
export async function setTankCapacityController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const tankId = req.params.tankId;

    if (typeof tankId !== "string" || !tankId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid tank ID."
      });
      return;
    }

    const { capacityLitres } = req.body;

    if (
      typeof capacityLitres !== "number" ||
      !Number.isFinite(capacityLitres) ||
      capacityLitres <= 0
    ) {
      res.status(400).json({
        success: false,
        message: "Tank capacity must be a positive number."
      });
      return;
    }

    await setTankCapacity(tankId, capacityLitres);

    const estimate = await getTankLevelEstimate(tankId);

    res.status(200).json({
      success: true,
      message: "Tank capacity configured successfully.",
      data: estimate
    });

  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    if (message.includes("has not been initialized")) {
      res.status(404).json({
        success: false,
        message
      });
      return;
    }

    console.error("Tank capacity configuration error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to configure tank capacity."
    });
  }
}

// POST /api/tanks/:tankId/level/migrate
export async function migrateTankLevelBaselineController(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const tankId = req.params.tankId;

    if (typeof tankId !== "string" || !tankId.trim()) {
      res.status(400).json({
        success: false,
        message: "Invalid tank ID."
      });
      return;
    }

    const { referenceLevelPercentage } = req.body;

    if (
      typeof referenceLevelPercentage !== "number" ||
      !Number.isFinite(referenceLevelPercentage) ||
      referenceLevelPercentage < 0 ||
      referenceLevelPercentage > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Reference level must be between 0 and 100."
      });
      return;
    }

    const config = await migrateTankLevelBaseline(
      tankId,
      referenceLevelPercentage
    );

    res.status(200).json({
      success: true,
      message: "Tank baseline migration completed successfully.",
      data: config
    });

  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    console.error("Tank baseline migration error:", error);

    res.status(400).json({
      success: false,
      message
    });
  }
}
