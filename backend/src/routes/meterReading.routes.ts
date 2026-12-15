
import { Router } from "express";

import {
  getAllLatestReadings,
  getLatestReading,
  getReadingHistory
} from "../controllers/meterReading.controller.js";

const router = Router();

// Retrieve latest readings for all meters.
router.get("/latest", getAllLatestReadings);

// Retrieve historical readings for one meter.
router.get("/:meterId/history", getReadingHistory);

// Retrieve latest reading for one meter.
router.get("/:meterId/latest", getLatestReading);

export default router;
