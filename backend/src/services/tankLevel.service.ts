import { realtimeDatabase } from "../config/firebase.js";

import { getMetersByTankId } from "./meterRegistry.service.js";

import {
  getInletMeterByTankId
} from "./inletMeterRegistry.service.js";

import {
  getAllLatestMeterReadings,
  getAllLatestInletMeterReadings
} from "./meterData.service.js";

// ------------------------------------------
// Types
// ------------------------------------------

export interface TankLevelConfig {
  tankId: string;
  capacityLitres: number | null;
  initialLevelPercentage: number;

  baselineMeterConsumption: Record<string, number>;

  // Cumulative inlet meter readings at initialization.
  baselineInletConsumption: Record<string, number>;

  initializedAtMs: number;
}
export type TankLevelStatus =
  | "normal"
  | "low"
  | "critical"
  | "empty"
  | "unknown";

export interface TankLevelEstimate {
  tankId: string;
  capacityLitres: number | null;

  estimatedConsumptionLitres: number | null;
  estimatedRemainingLitres: number | null;
  estimatedLevelPercentage: number | null;

  status: TankLevelStatus;
  estimationType: "consumption_based";
  isEstimated: true;

  lastUpdatedAtMs: number | null;
}

interface MeterReadingData {
  totalConsumption?: number;
  updatedAtMs?: number;
  status?: string;
}

// ------------------------------------------
// Firebase references
// ------------------------------------------

const tankLevelConfigRef = realtimeDatabase.ref(
  "water_management/tank_level_configs"
);

// ------------------------------------------
// Initialize tank-level configuration
// ------------------------------------------

export async function initializeTankLevel(
  tankId: string,
  initialLevelPercentage: number
): Promise<TankLevelConfig> {

  if (
    !Number.isFinite(initialLevelPercentage) ||
    initialLevelPercentage < 0 ||
    initialLevelPercentage > 100
  ) {
    throw new Error(
      "Initial tank level must be between 0 and 100."
    );
  }

  const meters = getMetersByTankId(tankId);

  if (meters.length === 0) {
    throw new Error(
      `No registered meters found for ${tankId}.`
    );
  }
  const readings = await getAllLatestMeterReadings() as
    Record<string, { latest?: MeterReadingData }> | null;

  if (!readings) {
    throw new Error("No meter readings available.");
  }

  const baselineMeterConsumption: Record<string, number> = {};

  // Capture the current cumulative consumption of each building meter.
for (const meter of meters) {
  const reading = readings[meter.meterId]?.latest;

  if (
    !reading ||
    typeof reading.totalConsumption !== "number" ||
    !Number.isFinite(reading.totalConsumption) ||
    reading.totalConsumption < 0
  ) {
    throw new Error(
      `Valid consumption reading unavailable for ${meter.meterId}.`
    );
  }

  baselineMeterConsumption[meter.meterId] =
    reading.totalConsumption;
}

  const inletMeter = getInletMeterByTankId(tankId);

  if (!inletMeter || !inletMeter.isActive) {
    throw new Error(
      `No active inlet meter registered for ${tankId}.`
    );
  }

  // Retrieve the latest inlet meter readings.
  const inletReadings =
    await getAllLatestInletMeterReadings();

  if (!inletReadings) {
    throw new Error("No inlet meter readings available.");
  }

  // Get the reading for this tank's inlet meter.
  const inletReading =
    inletReadings[inletMeter.meterId]?.latest;

  if (
    !inletReading ||
    typeof inletReading.totalConsumption !== "number" ||
    !Number.isFinite(inletReading.totalConsumption) ||
    inletReading.totalConsumption < 0 ||
    inletReading.status !== "online"
  ) {
    throw new Error(
      `Valid inlet reading unavailable for ${inletMeter.meterId}.`
    );
  }

  // Capture the initial cumulative inlet consumption.
  const baselineInletConsumption: Record<string, number> = {
    [inletMeter.meterId]: inletReading.totalConsumption
  };
  const config: TankLevelConfig = {
    tankId,
    capacityLitres: null,
    initialLevelPercentage,
    baselineMeterConsumption,
    baselineInletConsumption,
    initializedAtMs: Date.now()
  };

  const tankRef = tankLevelConfigRef.child(tankId);

  // Prevent accidental overwriting of an existing baseline.
  const result = await tankRef.transaction(current => {
    if (current !== null) {
      return;
    }

    return config;
  });

  if (!result.committed) {
    throw new Error(
      `${tankId} is already initialized. Reinitialization requires an explicit operation.`
    );
  }

  return config;
}


export async function migrateTankLevelBaseline(
  tankId: string,
  referenceLevelPercentage: number
): Promise<TankLevelConfig> {

  if (
    !Number.isFinite(referenceLevelPercentage) ||
    referenceLevelPercentage < 0 ||
    referenceLevelPercentage > 100
  ) {
    throw new Error(
      "Reference level must be between 0 and 100."
    );
  }

  const tankRef = tankLevelConfigRef.child(tankId);
  const configSnapshot = await tankRef.get();

  if (!configSnapshot.exists()) {
    throw new Error(`${tankId} has not been initialized.`);
  }

  const existingConfig =
    configSnapshot.val() as TankLevelConfig;

  if (
    existingConfig.baselineInletConsumption &&
    Object.keys(existingConfig.baselineInletConsumption).length > 0
  ) {
    throw new Error(
      `${tankId} already has an inlet baseline. Migration is not required.`
    );
  }

  if (
    existingConfig.capacityLitres === null ||
    !Number.isFinite(existingConfig.capacityLitres) ||
    existingConfig.capacityLitres <= 0
  ) {
    throw new Error(
      `${tankId} must have a valid capacity before migration.`
    );
  }

  const meters = getMetersByTankId(tankId);
  const inletMeter = getInletMeterByTankId(tankId);

  if (!inletMeter || !inletMeter.isActive) {
    throw new Error(`No active inlet meter for ${tankId}.`);
  }

  const buildingReadings = await getAllLatestMeterReadings();
  const inletReadings = await getAllLatestInletMeterReadings();

  if (!buildingReadings || !inletReadings) {
    throw new Error("Unable to retrieve current meter readings.");
  }

  const baselineMeterConsumption: Record<string, number> = {};

  for (const meter of meters) {
    const reading = buildingReadings[meter.meterId]?.latest;

    if (
      !reading ||
      typeof reading.totalConsumption !== "number" ||
      !Number.isFinite(reading.totalConsumption) ||
      reading.totalConsumption < 0 ||
      reading.status !== "online"
    ) {
      throw new Error(
        `Valid reading unavailable for ${meter.meterId}.`
      );
    }

    baselineMeterConsumption[meter.meterId] =
      reading.totalConsumption;
  }

  const inletReading = inletReadings[inletMeter.meterId]?.latest;

  if (
    !inletReading ||
    typeof inletReading.totalConsumption !== "number" ||
    !Number.isFinite(inletReading.totalConsumption) ||
    inletReading.totalConsumption < 0 ||
    inletReading.status !== "online"
  ) {
    throw new Error(
      `Valid inlet reading unavailable for ${inletMeter.meterId}.`
    );
  }

  const baselineInletConsumption: Record<string, number> = {
    [inletMeter.meterId]: inletReading.totalConsumption
  };

  const migratedConfig: TankLevelConfig = {
    ...existingConfig,
    initialLevelPercentage: referenceLevelPercentage,
    baselineMeterConsumption,
    baselineInletConsumption,
    initializedAtMs: Date.now()
  };

  const result = await tankRef.transaction(current => {
    if (
      current === null ||
      (current.baselineInletConsumption &&
        Object.keys(current.baselineInletConsumption).length > 0)
    ) {
      return;
    }

    return migratedConfig;
  });

  if (!result.committed) {
    throw new Error(
      `${tankId} migration was not completed. Configuration may have changed.`
    );
  }

  return migratedConfig;
}


// ------------------------------------------
// Configure tank capacity
// ------------------------------------------

export async function setTankCapacity(
  tankId: string,
  capacityLitres: number
): Promise<void> {

  if (
    !Number.isFinite(capacityLitres) ||
    capacityLitres <= 0
  ) {
    throw new Error(
      "Tank capacity must be a positive number."
    );
  }

  const tankRef = tankLevelConfigRef.child(tankId);

  const snapshot = await tankRef.get();

  if (!snapshot.exists()) {
    throw new Error(
      `${tankId} has not been initialized.`
    );
  }

  // Updating capacity does not change the meter baseline.
  await tankRef.child("capacityLitres").set(capacityLitres);
}

// ------------------------------------------
// Calculate tank-level estimate
// ------------------------------------------

export async function getTankLevelEstimate(
  tankId: string
): Promise<TankLevelEstimate | null> {

  const configSnapshot = await tankLevelConfigRef
    .child(tankId)
    .get();

  if (!configSnapshot.exists()) {
    return null;
  }

  const config = configSnapshot.val() as TankLevelConfig;

  const meters = getMetersByTankId(tankId);

  if (meters.length === 0) {
    return {
      tankId,
      capacityLitres: config.capacityLitres,
      estimatedConsumptionLitres: null,
      estimatedRemainingLitres: null,
      estimatedLevelPercentage: null,
      status: "unknown",
      estimationType: "consumption_based",
      isEstimated: true,
      lastUpdatedAtMs: null
    };
  }

  const readings = await getAllLatestMeterReadings() as
    Record<string, { latest?: MeterReadingData }> | null;

  if (!readings) {
    throw new Error("Unable to retrieve meter readings.");
  }

  let estimatedConsumptionLitres = 0;
  let lastUpdatedAtMs: number | null = null;

  // Check that every currently registered meter has a baseline.
  for (const meter of meters) {

    const baseline =
      config.baselineMeterConsumption[meter.meterId];

    if (typeof baseline !== "number") {
      throw new Error(
        `Missing baseline for ${meter.meterId}. Reinitialization or meter registration review is required.`
      );
    }

    const reading = readings[meter.meterId]?.latest;

    if (
      !reading ||
      typeof reading.totalConsumption !== "number" ||
      !Number.isFinite(reading.totalConsumption)
    ) {
      throw new Error(
        `Latest reading unavailable for ${meter.meterId}.`
      );
    }

    const currentConsumption = reading.totalConsumption;

    // A negative delta indicates an unexpected counter change.
    if (currentConsumption < baseline) {
      throw new Error(
        `Cumulative consumption decreased for ${meter.meterId}.`
      );
    }

    estimatedConsumptionLitres +=
      currentConsumption - baseline;

    if (
      typeof reading.updatedAtMs === "number" &&
      Number.isFinite(reading.updatedAtMs)
    ) {
      lastUpdatedAtMs = Math.max(
        lastUpdatedAtMs ?? 0,
        reading.updatedAtMs
      );
    }
  }

  // Capacity is not yet configured.
  if (
    config.capacityLitres === null ||
    !Number.isFinite(config.capacityLitres) ||
    config.capacityLitres <= 0
  ) {
    return {
      tankId,
      capacityLitres: null,
      estimatedConsumptionLitres,
      estimatedRemainingLitres: null,
      estimatedLevelPercentage: null,
      status: "unknown",
      estimationType: "consumption_based",
      isEstimated: true,
      lastUpdatedAtMs
    };
  }

  const initialVolumeLitres =
    config.capacityLitres *
    (config.initialLevelPercentage / 100);

  const estimatedRemainingLitres =
    initialVolumeLitres - estimatedConsumptionLitres;

  const rawPercentage =
    (estimatedRemainingLitres / config.capacityLitres) * 100;

  // Clamp the displayed percentage to 0–100.
  const estimatedLevelPercentage = Math.max(
    0,
    Math.min(100, rawPercentage)
  );

  // Status thresholds.
  let status: TankLevelStatus;

  if (estimatedRemainingLitres <= 0) {
    status = "empty";
  } else if (estimatedLevelPercentage <= 10) {
    status = "critical";
  } else if (estimatedLevelPercentage <= 20) {
    status = "low";
  } else {
    status = "normal";
  }

  return {
    tankId,
    capacityLitres: config.capacityLitres,
    estimatedConsumptionLitres,
    estimatedRemainingLitres,
    estimatedLevelPercentage,
    status,
    estimationType: "consumption_based",
    isEstimated: true,
    lastUpdatedAtMs
  };
}
