import type { Request, Response } from "express";

import {
    getLatestPipeMeterReading,
    getAllLatestPipeMeterReadings,
    getPipeMeterHistory
} from "../services/meterData.service.js";

import {
    getAllPipeMeters,
    getPipeMeterById
} from "../services/pipeMeterRegistry.service.js";

// GET /api/pipe-readings/latest
export async function getAllLatestPipeReadings(
    _req: Request,
    res: Response
): Promise<void> {
    try {
        const readings = await getAllLatestPipeMeterReadings();

        res.status(200).json({
            success: true,
            count: Object.keys(readings ?? {}).length,
            data: readings ?? {}
        });
    } catch (error) {
        console.error("Pipe readings retrieval error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve pipe meter readings."
        });
    }
}

// GET /api/pipe-readings/meters
export function getPipeMeterRegistry(
    _req: Request,
    res: Response
): void {
    res.status(200).json({
        success: true,
        count: getAllPipeMeters().length,
        data: getAllPipeMeters()
    });
}

// GET /api/pipe-readings/:meterId/latest
export async function getLatestPipeReading(
    req: Request,
    res: Response
): Promise<void> {
    try {
        
 const meterId = Array.isArray(req.params.meterId)
  ? req.params.meterId[0]
  : req.params.meterId;
        const meter = getPipeMeterById(meterId);

        if (!meter) {
            res.status(404).json({
                success: false,
                message: `Pipe meter ${meterId} was not found.`
            });
            return;
        }

        const reading = await getLatestPipeMeterReading(meterId);

        res.status(200).json({
            success: true,
            meter,
            data: reading
        });
    } catch (error) {
        console.error("Latest pipe reading retrieval error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve the latest pipe reading."
        });
    }
}

// GET /api/pipe-readings/:meterId/history
export async function getPipeReadingHistory(
    req: Request,
    res: Response
): Promise<void> {
    try {
      const meterId = Array.isArray(req.params.meterId)
  ? req.params.meterId[0]
  : req.params.meterId;

        const meter = getPipeMeterById(meterId);

        if (!meter) {
            res.status(404).json({
                success: false,
                message: `Pipe meter ${meterId} was not found.`
            });
            return;
        }

        const rawLimit = req.query.limit;
        const limit = rawLimit === undefined ? 100 : Number(rawLimit);

        if (
            !Number.isInteger(limit) ||
            limit < 1 ||
            limit > 500
        ) {
            res.status(400).json({
                success: false,
                message: "Limit must be an integer between 1 and 500."
            });
            return;
        }

        const history = await getPipeMeterHistory(meterId, limit);

        res.status(200).json({
            success: true,
            meter,
            meterId,
            count: history.length,
            data: history
        });
    } catch (error) {
        console.error("Pipe reading history retrieval error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve pipe meter history."
        });
    }
}