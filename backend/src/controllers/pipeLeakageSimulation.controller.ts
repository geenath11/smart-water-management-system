import type { Request, Response } from "express";

import {
    disablePipeLeakageSimulation,
    getAvailableLeakagePipes,
    getPipeLeakageSimulationConfig,
    updatePipeLeakageSimulationConfig
} from "../services/pipeLeakageSimulationConfig.service.js";

// Get the active leakage configuration and eligible monitored pipes.
export function getPipeLeakageConfig(
    req: Request,
    res: Response
): void {
    res.status(200).json({
        success: true,
        data: {
            configuration: getPipeLeakageSimulationConfig(),
            availablePipes: getAvailableLeakagePipes()
        }
    });
}

// Update the simulated leakage scenario.
export function updatePipeLeakageConfig(
    req: Request,
    res: Response
): void {
    try {
        const configuration =
            updatePipeLeakageSimulationConfig(req.body);

        res.status(200).json({
            success: true,
            message: "Pipe leakage simulation configuration updated.",
            data: configuration
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error instanceof Error
                ? error.message
                : "Invalid pipe leakage configuration."
        });
    }
}

// Disable simulated leakage without deleting the selected configuration.
export function disablePipeLeakageConfig(
    req: Request,
    res: Response
): void {
    const configuration = disablePipeLeakageSimulation();

    res.status(200).json({
        success: true,
        message: "Pipe leakage simulation disabled.",
        data: configuration
    });
}
