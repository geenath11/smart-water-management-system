
import { Router } from "express";

import {
  getNetworkStatus,
  getValves,
  updateValve,
  getBuildingSupplyStatuses,
  getBuildingSupply,
  getPipes,
  getPipeStatus
} from "../controllers/pipeNetwork.controller.js";

import { localOnlyMiddleware } from "../middleware/localOnly.middleware.js";
import {
  getNetworkTopology
} from "../controllers/pipeNetwork.controller.js";

const router = Router();

// Protect network-control endpoints.
router.use(localOnlyMiddleware);

// Overall network status.
router.get("/status", getNetworkStatus);

// Valve management.
router.get("/valves", getValves);
router.put("/valves/:valveId", updateValve);

// Building water availability.
router.get("/buildings", getBuildingSupplyStatuses);
router.get("/buildings/:buildingId/supply", getBuildingSupply);

// Pipe information.
router.get("/pipes", getPipes);
router.get("/pipes/:pipeId/status", getPipeStatus);
// Complete network topology.
router.get("/topology", getNetworkTopology);

export default router;
