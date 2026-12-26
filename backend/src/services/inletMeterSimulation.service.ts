
import {
  getAllInletMeters
} from "./inletMeterRegistry.service.js";

import {
  getLatestInletMeterReading,
  saveLatestInletMeterReading,
  saveInletMeterHistory
} from "./meterData.service.js";

import {
  getAllInletSimulationConfigs
} from "./inletSimulationConfig.service.js";

import type {
  InletMeterReading
} from "../models/meter.model.js";

import type {
  InletSimulationConfig
} from "../models/inletSimulationConfig.model.js";

// Approximate sensor calibration.
const PULSES_PER_LITRE = 450;

// Generate a random flow rate using the tank's configuration.
function generateFlowRate(
  minFlowRate: number,
  maxFlowRate: number
): number {
  return Number(
    (
      Math.random() *
        (maxFlowRate - minFlowRate) +
      minFlowRate
    ).toFixed(2)
  );
}

// Generate one inlet meter reading.
async function simulateInletMeter(
  meterId: string,
  tankId: string,
  config: InletSimulationConfig
): Promise<InletMeterReading> {

  const previousReading =
    await getLatestInletMeterReading(meterId);

  const now = Date.now();

  const flowRate = generateFlowRate(
    config.minFlowRate,
    config.maxFlowRate
  );

  let additionalConsumption = 0;

  if (previousReading) {
    const elapsedMs = Math.max(
      0,
      now - previousReading.updatedAtMs
    );

    // Prevent excessive catch-up after server downtime.
    const elapsedSeconds = Math.min(
      elapsedMs / 1000,
      15
    );

    // Estimate average flow during the interval.
    const averageFlowRate =
      (previousReading.flowRate + flowRate) / 2;

    additionalConsumption =
      (averageFlowRate / 60) * elapsedSeconds;
  }

  // Preserve cumulative water consumption.
  const previousConsumption =
    previousReading?.totalConsumption ?? 0;

  const totalConsumption =
    previousConsumption + additionalConsumption;

  // Preserve cumulative pulse count.
  const previousPulseCount =
    previousReading?.pulseCount ?? 0;

  const additionalPulses = Math.round(
    additionalConsumption * PULSES_PER_LITRE
  );

  const targetFlowRate = Number(
    (
      (config.minFlowRate + config.maxFlowRate) / 2
    ).toFixed(2)
  );

  const reading: InletMeterReading = {
    meterId,
    tankId,
    meterType: "inlet",

    flowRate,

    totalConsumption: Number(
      totalConsumption.toFixed(3)
    ),

    pulseCount: previousPulseCount + additionalPulses,

    targetFlowRate,

    dataSource: "simulated",
    status: "online",

    updatedAtMs: now
  };

  await saveLatestInletMeterReading(reading);
  await saveInletMeterHistory(reading);

  return reading;
}

// Simulate all registered inlet meters.
export async function simulateAllInletMeters():
  Promise<InletMeterReading[]> {

  const meters = getAllInletMeters();

  // Retrieve the latest configuration for every tank.
  const configs = await getAllInletSimulationConfigs();

  // Create a lookup using tank IDs.
  const configMap = new Map(
    configs.map(config => [
      config.tankId,
      config
    ])
  );

  const readings = await Promise.all(
    meters
      .filter(meter => meter.isActive)
      .map(meter => {
        const config = configMap.get(meter.tankId);

        if (!config) {
          throw new Error(
            `Missing inlet simulation configuration for ${meter.tankId}`
          );
        }

        return simulateInletMeter(
          meter.meterId,
          meter.tankId,
          config
        );
      })
  );

  return readings;
}
