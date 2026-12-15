
import { Router } from "express";

import {
  getBuildings,
  getBuilding,
  getBuildingByMeter,
  getTankBuildings
} from "../controllers/building.controller.js";

const router = Router();

// Retrieve all buildings.
router.get("/", getBuildings);

// Find a building using its meter ID.
router.get("/meter/:meterId", getBuildingByMeter);

// Find a building using its building ID.
router.get("/:buildingId", getBuilding);

export default router;
