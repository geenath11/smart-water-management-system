
import {
  getAllInletMeters
} from "./inletMeterRegistry.service.js";

import {
  getLatestInletMeterReading,
  saveLatestInletMeterReading,
  saveInletMeterHistory
} from "./meterData.service.js";

import type {
  InletMeterReading
} from "../models/meter.model.js";

// Simulation configuration.
const SIMULATION_INTERVAL_MS = 5000;

// Flow rates are litres per minute.
const MIN_FLOW_RATE = 8;
const MAX_FLOW_RATE = 15;

// Approximate sensor calibration.
const PULSES_PER_LITRE = 450;

// Generate a random flow rate.
function generateFlowRate(): number {
  return Number(
    (
      Math.random() *
        (MAX_FLOW_RATE - MIN_FLOW_RATE) +
      MIN_FLOW_RATE
    ).toFixed(2)
  );
}

// Generate one inlet meter reading.

async function simulateInletMeter(
  meterId: string,
  tankId: string
): Promise<InletMeterReading> {

  const previousReading =
    await getLatestInletMeterReading(meterId);

  const now = Date.now();
  const flowRate = generateFlowRate();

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

  const previousConsumption =
    previousReading?.totalConsumption ?? 0;

  const totalConsumption =
    previousConsumption + additionalConsumption;

  const previousPulseCount =
    previousReading?.pulseCount ?? 0;

  const additionalPulses = Math.round(
    additionalConsumption * PULSES_PER_LITRE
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
    targetFlowRate: 12,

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

  const readings = await Promise.all(
    meters
      .filter(meter => meter.isActive)
      .map(meter =>
        simulateInletMeter(
          meter.meterId,
          meter.tankId
        )
      )
  );

  return readings;
}
