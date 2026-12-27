import { Router } from "express";

import {
  getAllLatestPipeReadings,
  getLatestPipeReading,
  getPipeReadingHistory,
  getPipeMeterRegistry
} from "../controllers/pipeReading.controller.js";

const router = Router();

router.get("/latest", getAllLatestPipeReadings);

router.get("/meters", getPipeMeterRegistry);

router.get("/:meterId/history", getPipeReadingHistory);

router.get("/:meterId/latest", getLatestPipeReading);

export default router;