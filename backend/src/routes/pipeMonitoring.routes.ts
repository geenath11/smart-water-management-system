import { Router } from "express";

import {
  getAllPipeMonitoringRecords,
  getLatestPipeMonitoring,
  getPipeMonitoringHistoryRecords
} from "../controllers/pipeMonitoring.controller.js";

const router = Router();

router.get("/", getAllPipeMonitoringRecords);

router.get("/:pipeId/history", getPipeMonitoringHistoryRecords);

router.get("/:pipeId/latest", getLatestPipeMonitoring);

export default router;