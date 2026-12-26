
import { getAllMeters } from "./meterRegistry.service.js";
import { getSimulationConfig } from "./buildingRegistry.service.js";

import {
    getLatestMeterReading,
    saveLatestMeterReading,
    saveMeterHistory
} from "./meterData.service.js";

import type { MeterReading } from "../models/meter.model.js";

// Internal state maintained for each simulated meter.
interface SimulationMeterState {
    totalConsumption: number;
    pulseCount: number;
    pulseRemainder: number;
    lastUpdatedAtMs: number;
}

const meterStates = new Map<string, SimulationMeterState>();

let simulationTimer: ReturnType<typeof setInterval> | null = null;
let startPromise: Promise<void> | null = null;
let stopRequested = false;
let isCycleRunning = false;
let lastHistoryAtMs = Date.now();

// Approximate simulation value only, not physical sensor calibration.
const SIMULATED_PULSES_PER_LITRE = 450;

// Demonstration values, not measured university consumption.
const CATEGORY_FLOW_RATES: Record<string, number> = {
    academic: 5,
    laboratory: 4,
    library: 2,
    cafeteria: 9,
    auditorium: 3,
    hostel: 7,
    administrative: 3,
    sports: 6,
    other: 3
};

function getTargetFlowRate(category: string): number {
    return CATEGORY_FLOW_RATES[category] ?? 3;
}

function generateFlowRate(targetFlowRate: number): number {
    if (Math.random() < 0.12) {
        return 0;
    }

    const variation = 0.75 + Math.random() * 0.5;

    return Number((targetFlowRate * variation).toFixed(2));
}

// Initialize meters and publish an initial reading.
// The initial reading has zero additional consumption.
async function initializeMeterStates(): Promise<void> {
    const meters = getAllMeters().filter(
        meter =>
            meter.isActive &&
            meter.dataSource === "simulated"
    );
    const results = await Promise.allSettled(
        meters.map(async meter => {
            const previousReading = await getLatestMeterReading(meter.meterId);
            const currentTimeMs = Date.now();

            const state: SimulationMeterState = {
                totalConsumption: previousReading?.totalConsumption ?? 0,
                pulseCount: previousReading?.pulseCount ?? 0,
                pulseRemainder: 0,
                lastUpdatedAtMs: currentTimeMs
            };

            meterStates.set(meter.meterId, state);

            const targetFlowRate = getTargetFlowRate(meter.category);

            const initialReading: MeterReading = {
                meterId: meter.meterId,
                buildingId: meter.buildingId,
                tankId: meter.tankId,
                flowRate: generateFlowRate(targetFlowRate),
                totalConsumption: Number(state.totalConsumption.toFixed(3)),
                pulseCount: state.pulseCount,
                targetFlowRate,
                dataSource: "simulated",
                status: "online",
                updatedAtMs: currentTimeMs
            };

            await saveLatestMeterReading(initialReading);
        })
    );

    const successful = results.filter(
        result => result.status === "fulfilled"
    ).length;

    const failed = results.length - successful;

    console.log(
        `Simulation initialization: ${successful} successful, ${failed} failed.`
    );
}

// Generate and save the next reading for one meter.
async function updateMeter(
    meter: ReturnType<typeof getAllMeters>[number],
    currentTimeMs: number,
    saveHistory: boolean
): Promise<void> {
    const state = meterStates.get(meter.meterId);

    if (!state) return;

    const elapsedSeconds =
        (currentTimeMs - state.lastUpdatedAtMs) / 1000;

    if (elapsedSeconds <= 0) return;

    const targetFlowRate = getTargetFlowRate(meter.category);
    const flowRate = generateFlowRate(targetFlowRate);

    // Calculate water consumed during this interval.
    const consumedLitres = (flowRate * elapsedSeconds) / 60;

    const nextTotalConsumption =
        state.totalConsumption + consumedLitres;

    // Preserve fractional pulses instead of rounding them away.
    const totalPulses =
        state.pulseRemainder +
        consumedLitres * SIMULATED_PULSES_PER_LITRE;

    const additionalPulses = Math.floor(totalPulses);
    const nextPulseRemainder = totalPulses - additionalPulses;
    const nextPulseCount = state.pulseCount + additionalPulses;

    const reading: MeterReading = {
        meterId: meter.meterId,
        buildingId: meter.buildingId,
        tankId: meter.tankId,
        flowRate,
        totalConsumption: Number(nextTotalConsumption.toFixed(3)),
        pulseCount: nextPulseCount,
        targetFlowRate,
        dataSource: "simulated",
        status: "online",
        updatedAtMs: currentTimeMs
    };

    // Save latest first. Only commit in-memory state after this succeeds.
    await saveLatestMeterReading(reading);

    state.totalConsumption = nextTotalConsumption;
    state.pulseCount = nextPulseCount;
    state.pulseRemainder = nextPulseRemainder;
    state.lastUpdatedAtMs = currentTimeMs;

    // Save historical snapshot when required.
    if (saveHistory) {
        await saveMeterHistory(reading);
    }
}

// Execute one complete simulation cycle.
async function runSimulationCycle(): Promise<void> {
    if (isCycleRunning) return;

    isCycleRunning = true;

    try {
        const meters = getAllMeters().filter(
            meter =>
                meter.isActive &&
                meter.dataSource === "simulated" 
        );

        const currentTimeMs = Date.now();
        const config = getSimulationConfig();

        const historyIntervalMs =
            config.historyIntervalSeconds * 1000;

        const saveHistory =
            currentTimeMs - lastHistoryAtMs >= historyIntervalMs;

        const results = await Promise.allSettled(
            meters.map(meter =>
                updateMeter(meter, currentTimeMs, saveHistory)
            )
        );

        const successful = results.filter(
            result => result.status === "fulfilled"
        ).length;

        const failed = results.length - successful;

        if (saveHistory) {
            lastHistoryAtMs = currentTimeMs;
        }

        console.log(
            `Simulation cycle: ${successful} successful, ${failed} failed.`
        );

        // Log individual failures for debugging.
        results.forEach((result, index) => {
            if (result.status === "rejected") {
                console.error(
                    `Simulation failed for ${meters[index].meterId}:`,
                    result.reason
                );
            }
        });
    } catch (error) {
        console.error("Meter simulation cycle failed:", error);
    } finally {
        isCycleRunning = false;
    }
}


// Start the simulation engine.
export async function startMeterSimulation(): Promise<void> {
    // Prevent duplicate starts.
    if (simulationTimer) {
        console.log("Meter simulation is already running.");
        return;
    }

    // If initialization is already happening, wait for it.
    if (startPromise) {
        await startPromise;
        return;
    }

    const config = getSimulationConfig();

    if (!config.enabled || config.mode === "physical_only") {
        console.log("Meter simulation is disabled by configuration.");
        return;
    }

    stopRequested = false;

    const startup = (async () => {
        await initializeMeterStates();

        // Do not start if a stop was requested during initialization.
        if (stopRequested) {
            console.log("Meter simulation startup cancelled.");
            return;
        }

        lastHistoryAtMs = Date.now();

        simulationTimer = setInterval(
            () => {
                void runSimulationCycle();
            },
            config.updateIntervalSeconds * 1000
        );

        console.log(
            `Meter simulation started. Update interval: ${config.updateIntervalSeconds} seconds.`
        );
    })();

    startPromise = startup;

    try {
        await startup;
    } finally {
        if (startPromise === startup) {
            startPromise = null;
        }
    }
}

// Stop the simulation engine.
export function stopMeterSimulation(): void {
    stopRequested = true;

    if (simulationTimer) {
        clearInterval(simulationTimer);
        simulationTimer = null;
    }

    console.log("Meter simulation stopped.");
}

// Return the actual simulation state.
export function getMeterSimulationStatus() {
    return {
        running: simulationTimer !== null,
        starting: startPromise !== null,
        cycleRunning: isCycleRunning
    };
}
