
import {
  getAllMeters,
  getMetersByTankId
} from "./meterRegistry.service.js";

import {
  getAllLatestMeterReadings
} from "./meterData.service.js";

import type { MeterReading } from "../models/meter.model.js";

interface TankMeterData {
  latest?: MeterReading;
}

export interface TankSummary {
  tankId: string;

  totalMeterCount: number;
  activeMeterCount: number;

  onlineMeterCount: number;
  offlineMeterCount: number;
  maintenanceMeterCount: number;
  noReadingMeterCount: number;

  simulatedMeterCount: number;
  physicalMeterCount: number;

  totalDemandLitresPerMinute: number;
  totalCumulativeConsumptionLitres: number;

  lastUpdatedAtMs: number | null;
}

// Generate a summary for one tank.
export async function getTankSummary(
  tankId: string
): Promise<TankSummary | null> {

  const meters = getMetersByTankId(tankId);

  // An unknown tank has no registered meters.
  if (meters.length === 0) {
    return null;
  }

  // Retrieve all latest readings in one Firebase read.
  const allReadings =
    await getAllLatestMeterReadings() as Record<
      string,
      TankMeterData
    >;

  const activeMeters = meters.filter(
    meter => meter.isActive
  );

  let onlineMeterCount = 0;
  let offlineMeterCount = 0;
  let maintenanceMeterCount = 0;
  let noReadingMeterCount = 0;

  let totalDemandLitresPerMinute = 0;
  let totalCumulativeConsumptionLitres = 0;

  let lastUpdatedAtMs: number | null = null;
  const nowMs = Date.now();

  const SIMULATED_METER_STALE_AFTER_MS = 15_000;

  for (const meter of activeMeters) {

    const reading = allReadings[meter.meterId]?.latest;

    // Count the meter even if it has no reading.
    if (!reading) {
      noReadingMeterCount++;
      continue;
    }

   
    // Count meter status using reading freshness.
    switch (reading.status) {
      case "online": {
        const isStaleSimulatedMeter =
          meter.dataSource === "simulated" &&
          (
            !Number.isFinite(reading.updatedAtMs) ||
            nowMs - reading.updatedAtMs >
              SIMULATED_METER_STALE_AFTER_MS
          );

        if (isStaleSimulatedMeter) {
          offlineMeterCount++;
          break;
        }

        onlineMeterCount++;

        if (
          Number.isFinite(reading.flowRate) &&
          reading.flowRate >= 0
        ) {
          totalDemandLitresPerMinute += reading.flowRate;
        }

        break;
      }

      case "offline":
        offlineMeterCount++;
        break;

      case "maintenance":
        maintenanceMeterCount++;
        break;
    }

    // Add cumulative consumption when valid.
    if (
      Number.isFinite(reading.totalConsumption) &&
      reading.totalConsumption >= 0
    ) {
      totalCumulativeConsumptionLitres +=
        reading.totalConsumption;
    }

    // Find the latest reading timestamp.
    if (
      Number.isFinite(reading.updatedAtMs) &&
      (
        lastUpdatedAtMs === null ||
        reading.updatedAtMs > lastUpdatedAtMs
      )
    ) {
      lastUpdatedAtMs = reading.updatedAtMs;
    }
  }

  return {
    tankId,

    totalMeterCount: meters.length,
    activeMeterCount: activeMeters.length,

    onlineMeterCount,
    offlineMeterCount,
    maintenanceMeterCount,
    noReadingMeterCount,

    simulatedMeterCount: activeMeters.filter(
      meter => meter.dataSource === "simulated"
    ).length,

    physicalMeterCount: activeMeters.filter(
      meter => meter.dataSource === "physical"
    ).length,

    totalDemandLitresPerMinute: Number(
      totalDemandLitresPerMinute.toFixed(2)
    ),

    totalCumulativeConsumptionLitres: Number(
      totalCumulativeConsumptionLitres.toFixed(3)
    ),

    lastUpdatedAtMs
  };
}

// Generate summaries for every registered tank.
export async function getAllTankSummaries(): Promise<TankSummary[]> {

  const tankIds = [
    ...new Set(
      getAllMeters().map(meter => meter.tankId)
    )
  ];

  const results = await Promise.all(
    tankIds.map(tankId => getTankSummary(tankId))
  );

  return results.filter(
    (summary): summary is TankSummary => summary !== null
  );
}
