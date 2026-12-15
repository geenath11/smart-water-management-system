
import { Router } from "express";

import { getTankBuildings } from "../controllers/building.controller.js";

import {
  getAllTankMonitoring,
  getTankMonitoring
} from "../controllers/tankMonitoring.controller.js";

import {
  initializeTankLevelController,
  getTankLevelController,
  setTankCapacityController,
    migrateTankLevelBaselineController
} from "../controllers/tankLevel.controller.js";

const router = Router();

// Tank monitoring endpoints
router.get("/monitoring", getAllTankMonitoring);
router.get("/monitoring/:tankId", getTankMonitoring);

// Building lookup endpoint
router.get("/:tankId/buildings", getTankBuildings);

// Tank level initialization
router.post(
  "/:tankId/level/initialize",
  initializeTankLevelController
);

// Retrieve estimated tank level
router.get(
  "/:tankId/level",
  getTankLevelController
);

// Configure tank capacity
router.put(
  "/:tankId/level/capacity",
  setTankCapacityController
);
// Migrate existing tank-level baselines
router.post(
  "/:tankId/level/migrate",
  migrateTankLevelBaselineController
);

export default router;
