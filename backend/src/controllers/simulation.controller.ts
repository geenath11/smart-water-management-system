import {
    getAllInletSimulationConfigs,
    getInletSimulationConfig,
    updateInletSimulationConfig
} from "../services/inletSimulationConfig.service.js";

import {
    getInletMeterByTankId
} from "../services/inletMeterRegistry.service.js";
import type { Request, Response } from "express";

import {
    startMeterSimulation,
    stopMeterSimulation,
    getMeterSimulationStatus
} from "../services/meterSimulation.service.js";

import {
    startInletMeterSimulation,
    stopInletMeterSimulation,
    getInletMeterSimulationStatus
} from "../services/inletMeterSimulationRunner.service.js";

// Get the status of both simulation engines.
export function getSimulationStatus(
    req: Request,
    res: Response
): void {
    res.status(200).json({
        success: true,
        data: {
            building: getMeterSimulationStatus(),
            inlet: getInletMeterSimulationStatus()
        }
    });
}

// Start building-meter simulation.
export async function startBuildingSimulation(
    req: Request,
    res: Response
): Promise<void> {
    try {
        await startMeterSimulation();

        res.status(200).json({
            success: true,
            message: "Building simulation start requested.",
            data: getMeterSimulationStatus()
        });
    } catch (error) {
        console.error("Building simulation start failed:", error);

        res.status(500).json({
            success: false,
            message: "Failed to start building simulation."
        });
    }
}

// Stop building-meter simulation.
export function stopBuildingSimulation(
    req: Request,
    res: Response
): void {
    stopMeterSimulation();

    res.status(200).json({
        success: true,
        message: "Building simulation stopped.",
        data: getMeterSimulationStatus()
    });
}

// Start tank-inlet simulation.
export function startInletSimulation(
    req: Request,
    res: Response
): void {
    startInletMeterSimulation();

    res.status(200).json({
        success: true,
        message: "Inlet simulation start requested.",
        data: getInletMeterSimulationStatus()
    });
}

// Stop tank-inlet simulation.
export function stopInletSimulation(
    req: Request,
    res: Response
): void {
    stopInletMeterSimulation();

    res.status(200).json({
        success: true,
        message: "Inlet simulation stopped.",
        data: getInletMeterSimulationStatus()
    });
}

const VALID_INLET_MODES = [
    "normal",
    "reduced",
    "interruption",
    "refilling"
];

// Get configurations for all inlet tanks.
export async function getAllInletConfigs(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const configs = await getAllInletSimulationConfigs();

        res.status(200).json({
            success: true,
            data: configs
        });
    } catch (error) {
        console.error("Failed to retrieve inlet configurations:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve inlet configurations."
        });
    }
}

// Get configuration for one tank.
export async function getInletConfig(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const tankId = req.params.tankId;

if (typeof tankId !== "string") {
    res.status(400).json({
        success: false,
        message: "Invalid tank ID."
    });
    return;
}

        if (!getInletMeterByTankId(tankId)) {
            res.status(400).json({
                success: false,
                message: `Invalid tank ID: ${tankId}`
            });
            return;
        }

        const config = await getInletSimulationConfig(tankId);

        res.status(200).json({
            success: true,
            data: config
        });
    } catch (error) {
        console.error("Failed to retrieve inlet configuration:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve inlet configuration."
        });
    }
}

// Update the supply mode for one tank.
export async function updateInletConfig(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const tankId = req.params.tankId;

if (typeof tankId !== "string") {
    res.status(400).json({
        success: false,
        message: "Invalid tank ID."
    });
    return;
}
        
        const mode: unknown = req.body?.mode;

        if (!getInletMeterByTankId(tankId)) {
            res.status(400).json({
                success: false,
                message: `Invalid tank ID: ${tankId}`
            });
            return;
        }

        if (
            typeof mode !== "string" ||
            !VALID_INLET_MODES.includes(mode)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid mode. Allowed modes: normal, reduced, interruption, refilling."
            });
            return;
        }

        const updatedConfig = await updateInletSimulationConfig(
            tankId,
            mode
        );

        res.status(200).json({
            success: true,
            message: `Inlet supply mode for ${tankId} updated successfully.`,
            data: updatedConfig
        });
    } catch (error) {
        console.error("Failed to update inlet configuration:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update inlet configuration."
        });
    }
}
