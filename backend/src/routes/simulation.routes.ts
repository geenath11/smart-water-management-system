
import { Router } from "express";

import {
    getSimulationStatus,
    startBuildingSimulation,
    stopBuildingSimulation,
    startInletSimulation,
    stopInletSimulation,
    getAllInletConfigs,
    getInletConfig,
    updateInletConfig
} from "../controllers/simulation.controller.js";

import { localOnlyMiddleware } from "../middleware/localOnly.middleware.js";

const router = Router();

// Protect every simulation-control endpoint.
router.use(localOnlyMiddleware);

// Overall simulation status.
router.get("/status", getSimulationStatus);

// Building-meter simulation.
router.post("/building/start", startBuildingSimulation);
router.post("/building/stop", stopBuildingSimulation);

// Tank-inlet configuration.
router.get("/inlet/config", getAllInletConfigs);
router.get("/inlet/config/:tankId", getInletConfig);
router.put("/inlet/config/:tankId", updateInletConfig);

// Tank-inlet simulation.
router.post("/inlet/start", startInletSimulation);
router.post("/inlet/stop", stopInletSimulation);

export default router;
