
import { Router } from "express";

import {
  getMeters,
  getMeter,
  getTankMeters,
  getMetersBySource
} from "../controllers/meter.controller.js";

const router = Router();

router.get("/", getMeters);

// Keep specific routes before the general /:meterId route.
router.get("/tank/:tankId", getTankMeters);

router.get("/source/:source", getMetersBySource);

router.get("/:meterId", getMeter);

export default router;
