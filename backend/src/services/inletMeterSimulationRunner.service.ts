
import {
  simulateAllInletMeters
} from "./inletMeterSimulation.service.js";

const SIMULATION_INTERVAL_MS = 5000;

let simulationTimer: ReturnType<typeof setInterval> | null = null;

let isRunning = false;
let isExecuting = false;

// Execute one simulation cycle.
async function runSimulationCycle(): Promise<void> {
  if (isExecuting) {
    return;
  }

  isExecuting = true;

  try {
    const readings = await simulateAllInletMeters();

    console.log(
      `[Inlet Simulation] ${readings.length} meters updated successfully.`
    );
  } catch (error) {
    console.error(
      "[Inlet Simulation] Simulation cycle failed:",
      error
    );
  } finally {
    isExecuting = false;
  }
}

// Start the simulation.
export function startInletMeterSimulation(): void {
  if (isRunning) {
    console.log("[Inlet Simulation] Already running.");
    return;
  }

  isRunning = true;

  console.log("[Inlet Simulation] Started.");

  // Execute immediately.
  void runSimulationCycle();

  // Execute every five seconds.
  simulationTimer = setInterval(() => {
    void runSimulationCycle();
  }, SIMULATION_INTERVAL_MS);
}

// Stop the simulation.
export function stopInletMeterSimulation(): void {
  if (simulationTimer) {
    clearInterval(simulationTimer);
    simulationTimer = null;
  }

  isRunning = false;

  console.log("[Inlet Simulation] Stopped.");
}
// Return the actual inlet simulation state.
export function getInletMeterSimulationStatus() {
  return {
    running: isRunning,
    executing: isExecuting
  };
}