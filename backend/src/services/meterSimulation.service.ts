
<<<<<<< Updated upstream
import { getAllMeters } from "./meterRegistry.service.js";
import { getSimulationConfig } from "./buildingRegistry.service.js";
=======
import {
    simulateAllPipeMeters
} from "./pipeMeterSimulation.service.js";

import { getAllMeters } from "./meterRegistry.service.js";
import { getSimulationConfig } from "./buildingRegistry.service.js";
import { calculateBuildingDemand } from "../utils/buildingDemand.js";
>>>>>>> Stashed changes

import {
    getLatestMeterReading,
    saveLatestMeterReading,
<<<<<<< Updated upstream
    saveMeterHistory
} from "./meterData.service.js";

import type { MeterReading } from "../models/meter.model.js";

// Internal state maintained for each simulated meter.
=======
    saveMeterHistory,
    saveMeterReadingAndDemandRecord
} from "./meterData.service.js";

import type {
    MeterReading,
    BuildingDemandRecord
} from "../models/meter.model.js";

import {
    getBuildingSupplyStatus
} from "./pipeNetworkState.service.js";

import {
    getPipeNetworkByTankId
} from "./pipeNetworkRegistry.service.js";

// --------------------------------------------------
// SIMULATION STATE
// --------------------------------------------------

>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
=======
// --------------------------------------------------
// FLOW RATE GENERATION
// --------------------------------------------------

>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
// Initialize meters and publish an initial reading.
// The initial reading has zero additional consumption.
=======
// --------------------------------------------------
// NETWORK SUPPLY AVAILABILITY
// --------------------------------------------------

function hasConfiguredPipeNetwork(tankId: string): boolean {
    return getPipeNetworkByTankId(tankId) !== undefined;
}

function isBuildingSupplyAvailable(
    buildingId: string,
    tankId: string
): boolean {
    // Preserve previous behaviour for meters without a network.
    if (!hasConfiguredPipeNetwork(tankId)) {
        return true;
    }

    return getBuildingSupplyStatus(buildingId).hasSupply;
}

// --------------------------------------------------
// INITIALIZE METER STATES
// --------------------------------------------------

// Initialize meters and publish an initial reading.
// All meters share the same initialization timestamp.
>>>>>>> Stashed changes
async function initializeMeterStates(): Promise<void> {
    const meters = getAllMeters().filter(
        meter =>
            meter.isActive &&
            meter.dataSource === "simulated"
    );
<<<<<<< Updated upstream
    const results = await Promise.allSettled(
        meters.map(async meter => {
            const previousReading = await getLatestMeterReading(meter.meterId);
            const currentTimeMs = Date.now();

            const state: SimulationMeterState = {
                totalConsumption: previousReading?.totalConsumption ?? 0,
                pulseCount: previousReading?.pulseCount ?? 0,
                pulseRemainder: 0,
                lastUpdatedAtMs: currentTimeMs
=======

    const initializationTimeMs = Date.now();

    const results = await Promise.allSettled(
        meters.map(async meter => {
            const previousReading = await getLatestMeterReading(
                meter.meterId
            );

            const state: SimulationMeterState = {
                totalConsumption:
                    previousReading?.totalConsumption ?? 0,
                pulseCount: previousReading?.pulseCount ?? 0,
                pulseRemainder: 0,
                lastUpdatedAtMs: initializationTimeMs
>>>>>>> Stashed changes
            };

            meterStates.set(meter.meterId, state);

<<<<<<< Updated upstream
            const targetFlowRate = getTargetFlowRate(meter.category);
=======
            const targetFlowRate = getTargetFlowRate(
                meter.category
            );
>>>>>>> Stashed changes

            const initialReading: MeterReading = {
                meterId: meter.meterId,
                buildingId: meter.buildingId,
                tankId: meter.tankId,
<<<<<<< Updated upstream
                flowRate: generateFlowRate(targetFlowRate),
                totalConsumption: Number(state.totalConsumption.toFixed(3)),
=======
                flowRate: generateAvailableFlowRate(
                    meter,
                    targetFlowRate
                ),
                totalConsumption: Number(
                    state.totalConsumption.toFixed(3)
                ),
>>>>>>> Stashed changes
                pulseCount: state.pulseCount,
                targetFlowRate,
                dataSource: "simulated",
                status: "online",
<<<<<<< Updated upstream
                updatedAtMs: currentTimeMs
=======
                updatedAtMs: initializationTimeMs
>>>>>>> Stashed changes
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
<<<<<<< Updated upstream
}

// Generate and save the next reading for one meter.
=======

    results.forEach((result, index) => {
        if (result.status === "rejected") {
            console.error(
                `Simulation initialization failed for ${meters[index].meterId}:`,
                result.reason
            );
        }
    });
}

// --------------------------------------------------
// UPDATE ONE METER
// --------------------------------------------------

>>>>>>> Stashed changes
async function updateMeter(
    meter: ReturnType<typeof getAllMeters>[number],
    currentTimeMs: number,
    saveHistory: boolean
<<<<<<< Updated upstream
): Promise<void> {
    const state = meterStates.get(meter.meterId);

    if (!state) return;
=======
): Promise<BuildingDemandRecord | null> {

    const state = meterStates.get(meter.meterId);

    if (!state) {
        throw new Error(
            `Simulation state missing for meter ${meter.meterId}.`
        );
    }
>>>>>>> Stashed changes

    const elapsedSeconds =
        (currentTimeMs - state.lastUpdatedAtMs) / 1000;

<<<<<<< Updated upstream
    if (elapsedSeconds <= 0) return;

    const targetFlowRate = getTargetFlowRate(meter.category);
    const flowRate = generateFlowRate(targetFlowRate);

    // Calculate water consumed during this interval.
    const consumedLitres = (flowRate * elapsedSeconds) / 60;
=======
    if (
        !Number.isFinite(elapsedSeconds) ||
        elapsedSeconds <= 0
    ) {
        throw new Error(
            `Invalid simulation interval for meter ${meter.meterId}.`
        );
    }

    const targetFlowRate = getTargetFlowRate(
        meter.category
    );

    // Generate requested demand independently of valve availability.
    const requestedFlowRate = generateFlowRate(
        targetFlowRate
    );

    // Check the network belonging to this meter's tank.
    const supplyAvailable = isBuildingSupplyAvailable(
        meter.buildingId,
        meter.tankId
    );

    // Actual flow depends on supply availability.
    const flowRate = supplyAvailable
        ? requestedFlowRate
        : 0;

    // Calculate requested, supplied, consumed and unmet water.
    const demand = calculateBuildingDemand({
        requestedFlowRateLpm: requestedFlowRate,
        supplyAvailable,
        elapsedSeconds
    });

    const {
        requestedDemandLitres,
        actualSuppliedLitres,
        actualConsumptionLitres,
        unmetDemandLitres
    } = demand;

    // Meter consumption only increases by actual consumption.
    const consumedLitres = actualConsumptionLitres;
>>>>>>> Stashed changes

    const nextTotalConsumption =
        state.totalConsumption + consumedLitres;

    // Preserve fractional pulses instead of rounding them away.
    const totalPulses =
        state.pulseRemainder +
        consumedLitres * SIMULATED_PULSES_PER_LITRE;

    const additionalPulses = Math.floor(totalPulses);
<<<<<<< Updated upstream
    const nextPulseRemainder = totalPulses - additionalPulses;
    const nextPulseCount = state.pulseCount + additionalPulses;

=======

    const nextPulseRemainder =
        totalPulses - additionalPulses;

    const nextPulseCount =
        state.pulseCount + additionalPulses;

    // Create the latest meter reading.
>>>>>>> Stashed changes
    const reading: MeterReading = {
        meterId: meter.meterId,
        buildingId: meter.buildingId,
        tankId: meter.tankId,
        flowRate,
<<<<<<< Updated upstream
        totalConsumption: Number(nextTotalConsumption.toFixed(3)),
=======
        totalConsumption: Number(
            nextTotalConsumption.toFixed(3)
        ),
>>>>>>> Stashed changes
        pulseCount: nextPulseCount,
        targetFlowRate,
        dataSource: "simulated",
        status: "online",
        updatedAtMs: currentTimeMs
    };

<<<<<<< Updated upstream
    // Save latest first. Only commit in-memory state after this succeeds.
    await saveLatestMeterReading(reading);

=======
    // Create a demand record for the meter's own tank network.
    const demandRecord: BuildingDemandRecord | null =
        hasConfiguredPipeNetwork(meter.tankId)
            ? {
                buildingId: meter.buildingId,
                meterId: meter.meterId,
                tankId: meter.tankId,
                requestedDemandLitres: Number(
                    requestedDemandLitres.toFixed(3)
                ),
                actualSuppliedLitres: Number(
                    actualSuppliedLitres.toFixed(3)
                ),
                actualConsumptionLitres: Number(
                    actualConsumptionLitres.toFixed(3)
                ),
                unmetDemandLitres: Number(
                    unmetDemandLitres.toFixed(3)
                ),
                supplyAvailable,
                intervalStartMs: state.lastUpdatedAtMs,
                intervalEndMs: currentTimeMs,
                dataSource: "simulated",
                recordedAtMs: currentTimeMs
            }
            : null;

    // Atomically save the latest reading and demand record.
    await saveMeterReadingAndDemandRecord(
        reading,
        demandRecord
    );

    // Update in-memory state after successful saves.
>>>>>>> Stashed changes
    state.totalConsumption = nextTotalConsumption;
    state.pulseCount = nextPulseCount;
    state.pulseRemainder = nextPulseRemainder;
    state.lastUpdatedAtMs = currentTimeMs;

    // Save historical snapshot when required.
    if (saveHistory) {
        await saveMeterHistory(reading);
    }
<<<<<<< Updated upstream
}

// Execute one complete simulation cycle.
async function runSimulationCycle(): Promise<void> {
    if (isCycleRunning) return;
=======

    return demandRecord;
}

// --------------------------------------------------
// SIMULATION CYCLE
// --------------------------------------------------

async function runSimulationCycle(): Promise<void> {
    if (isCycleRunning) {
        return;
    }
>>>>>>> Stashed changes

    isCycleRunning = true;

    try {
        const meters = getAllMeters().filter(
            meter =>
                meter.isActive &&
<<<<<<< Updated upstream
                meter.dataSource === "simulated" 
        );

        const currentTimeMs = Date.now();
=======
                meter.dataSource === "simulated"
        );

        const currentTimeMs = Date.now();

>>>>>>> Stashed changes
        const config = getSimulationConfig();

        const historyIntervalMs =
            config.historyIntervalSeconds * 1000;

        const saveHistory =
            currentTimeMs - lastHistoryAtMs >= historyIntervalMs;

        const results = await Promise.allSettled(
            meters.map(meter =>
<<<<<<< Updated upstream
                updateMeter(meter, currentTimeMs, saveHistory)
=======
                updateMeter(
                    meter,
                    currentTimeMs,
                    saveHistory
                )
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
        // Log individual failures for debugging.
=======
        // Collect valid building demand records.
        const demandRecords: BuildingDemandRecord[] = [];

>>>>>>> Stashed changes
        results.forEach((result, index) => {
            if (result.status === "rejected") {
                console.error(
                    `Simulation failed for ${meters[index].meterId}:`,
                    result.reason
                );
<<<<<<< Updated upstream
            }
        });
    } catch (error) {
        console.error("Meter simulation cycle failed:", error);
=======

                return;
            }

            if (result.value) {
                demandRecords.push(result.value);
            }
        });

        // Check whether demand-based pipe simulation is enabled.
        const pipeSimulationEnabled =
            process.env.ENABLE_PIPE_METER_SIMULATION === "true";

        if (!pipeSimulationEnabled) {
            return;
        }

        // Every building meter must succeed.
        if (
            failed !== 0 ||
            meters.length !== 40 ||
            demandRecords.length !== 40
        ) {
            console.warn(
                `Pipe simulation skipped. Expected 40 successful building demand records; received ${demandRecords.length}, with ${failed} failed meter updates.`
            );

            return;
        }

        try {
            // All demand records must share the same interval.
            const intervalStartMs =
                demandRecords[0].intervalStartMs;

            const intervalEndMs =
                demandRecords[0].intervalEndMs;

            // Calculate and persist pipe readings.
            const pipeReadings = await simulateAllPipeMeters(
                demandRecords,
                intervalStartMs,
                intervalEndMs
            );

            console.log(
                `[Pipe Simulation] ${pipeReadings.length} meter readings updated from building demand.`
            );
        } catch (error) {
            console.error(
                "[Pipe Simulation] Demand-based aggregation failed:",
                error
            );
        }

    } catch (error) {
        console.error(
            "Meter simulation cycle failed:",
            error
        );
>>>>>>> Stashed changes
    } finally {
        isCycleRunning = false;
    }
}

<<<<<<< Updated upstream

// Start the simulation engine.
export async function startMeterSimulation(): Promise<void> {
    // Prevent duplicate starts.
    if (simulationTimer) {
        console.log("Meter simulation is already running.");
=======
// --------------------------------------------------
// START SIMULATION
// --------------------------------------------------

export async function startMeterSimulation(): Promise<void> {
    // Prevent duplicate starts.
    if (simulationTimer) {
        console.log(
            "Meter simulation is already running."
        );

>>>>>>> Stashed changes
        return;
    }

    // If initialization is already happening, wait for it.
    if (startPromise) {
        await startPromise;
        return;
    }

    const config = getSimulationConfig();

<<<<<<< Updated upstream
    if (!config.enabled || config.mode === "physical_only") {
        console.log("Meter simulation is disabled by configuration.");
=======
    if (
        !config.enabled ||
        config.mode === "physical_only"
    ) {
        console.log(
            "Meter simulation is disabled by configuration."
        );

>>>>>>> Stashed changes
        return;
    }

    stopRequested = false;

    const startup = (async () => {
        await initializeMeterStates();

        // Do not start if a stop was requested during initialization.
        if (stopRequested) {
<<<<<<< Updated upstream
            console.log("Meter simulation startup cancelled.");
=======
            console.log(
                "Meter simulation startup cancelled."
            );

>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
// Stop the simulation engine.
=======
// --------------------------------------------------
// STOP SIMULATION
// --------------------------------------------------

>>>>>>> Stashed changes
export function stopMeterSimulation(): void {
    stopRequested = true;

    if (simulationTimer) {
        clearInterval(simulationTimer);
        simulationTimer = null;
    }

    console.log("Meter simulation stopped.");
}

<<<<<<< Updated upstream
// Return the actual simulation state.
=======
// --------------------------------------------------
// SIMULATION STATUS
// --------------------------------------------------

>>>>>>> Stashed changes
export function getMeterSimulationStatus() {
    return {
        running: simulationTimer !== null,
        starting: startPromise !== null,
        cycleRunning: isCycleRunning
    };
}
<<<<<<< Updated upstream
=======

// --------------------------------------------------
// GENERATE FLOW BASED ON NETWORK SUPPLY
// --------------------------------------------------

function generateAvailableFlowRate(
    meter: ReturnType<typeof getAllMeters>[number],
    targetFlowRate: number
): number {
    const supplyAvailable = isBuildingSupplyAvailable(
        meter.buildingId,
        meter.tankId
    );

    if (!supplyAvailable) {
        return 0;
    }

    return generateFlowRate(targetFlowRate);
}
>>>>>>> Stashed changes
