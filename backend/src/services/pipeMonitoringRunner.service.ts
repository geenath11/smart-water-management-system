
import {
  monitorAllPipes
} from "./pipeMonitoring.service.js";

import {
  processPipeNotification
} from "./notification.service.js";

import {
  getAllPipeMeters
} from "./pipeMeterRegistry.service.js";

import {
  getAllLatestPipeMeterReadings
} from "./meterData.service.js";

const MONITORING_INTERVAL_MS = 5000;
const MAX_INITIAL_READING_AGE_MS = 15000;

let monitoringTimer: ReturnType<typeof setInterval> | null = null;
let isRunning = false;
let isExecuting = false;

// Becomes true after the first complete set of usable readings exists.
// After initialization, normal monitoring handles stale/missing readings.
let initialReadingsReady = false;
let waitingMessageLogged = false;

async function hasInitialPipeReadings(): Promise<boolean> {
  const activeMeters = getAllPipeMeters().filter(
    meter => meter.isActive
  );

  if (activeMeters.length === 0) {
    return false;
  }

  const latestReadings = await getAllLatestPipeMeterReadings();

  if (!latestReadings) {
    return false;
  }

  const now = Date.now();

  return activeMeters.every(meter => {
    const reading = latestReadings[meter.meterId]?.latest;

    if (!reading) {
      return false;
    }

    const ageMs = now - reading.updatedAtMs;

    return (
      reading.status === "online" &&
      Number.isFinite(reading.updatedAtMs) &&
      ageMs >= 0 &&
      ageMs <= MAX_INITIAL_READING_AGE_MS &&
      Number.isFinite(reading.intervalVolumeLitres) &&
      reading.intervalVolumeLitres >= 0
    );
  });
}

// Run one independent monitoring cycle.
async function runMonitoringCycle(): Promise<void> {
  if (isExecuting) {
    return;
  }

  isExecuting = true;

  try {
    // Wait for the first complete set of fresh pipe readings.
    if (!initialReadingsReady) {
      initialReadingsReady = await hasInitialPipeReadings();

      if (!initialReadingsReady) {
        if (!waitingMessageLogged) {
          console.log(
            "[Pipe Monitoring] Waiting for initial pipe-meter readings."
          );

          waitingMessageLogged = true;
        }

        return;
      }

      console.log(
        "[Pipe Monitoring] Initial pipe-meter readings are ready."
      );
    }

    // Collect and save the latest monitoring records.
    const records = await monitorAllPipes();

    // Process notifications for each monitored pipe.
    for (const record of records) {
      try {
        await processPipeNotification(record);

        console.log(
          `[Pipe Monitoring] ${record.pipeId}: ` +
          `${record.status}` +
          (
            record.unaccountedWaterLitres !== null
              ? ` (${record.unaccountedWaterLitres} L, ` +
                `${record.unaccountedWaterPercentage}%)`
              : ""
          )
        );
      } catch (error) {
        console.error(
          `[Pipe Monitoring] Notification processing failed for ` +
          `${record.pipeId}:`,
          error
        );
      }
    }
  } catch (error) {
    console.error(
      "[Pipe Monitoring] Monitoring cycle failed:",
      error
    );
  } finally {
    isExecuting = false;
  }
}

// Start independent monitoring.
export function startPipeMonitoring(): void {
  if (isRunning) {
    console.log("[Pipe Monitoring] Already running.");
    return;
  }

  isRunning = true;

  initialReadingsReady = false;
  waitingMessageLogged = false;

  console.log("[Pipe Monitoring] Runner started.");

  // Run immediately, but wait for initial readings if necessary.
  void runMonitoringCycle();

  monitoringTimer = setInterval(() => {
    void runMonitoringCycle();
  }, MONITORING_INTERVAL_MS);
}

// Stop monitoring.
export function stopPipeMonitoring(): void {
  if (monitoringTimer) {
    clearInterval(monitoringTimer);
    monitoringTimer = null;
  }

  isRunning = false;

  console.log("[Pipe Monitoring] Runner stopped.");
}

export function getPipeMonitoringStatus() {
  return {
    running: isRunning,
    executing: isExecuting,
    initialReadingsReady
  };
}
