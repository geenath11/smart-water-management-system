
import {
  getAllPipeMeters,
  getPipeMetersByPipeId
} from "./pipeMeterRegistry.service.js";

import {
  getLatestPipeMeterReading,
  savePipeMeterReadingsAtomically
} from "./meterData.service.js";

import {
  aggregateTankPipeFlows
} from "./pipeFlowAggregation.service.js";

import type {
  BuildingDemandRecord,
  PipeMeterReading
} from "../models/meter.model.js";

const PULSES_PER_LITRE = 450;

function roundVolume(value: number): number {
  return Number(value.toFixed(3));
}

async function simulatePipe(
  pipeId: string,
  inletVolumeLitres: number,
  outletVolumeLitres: number,
  intervalStartMs: number,
  intervalEndMs: number
): Promise<PipeMeterReading[]> {

  const meters = getPipeMetersByPipeId(pipeId);

  const startMeter = meters.find(
    meter => meter.meterPosition === "start"
  );

  const endMeter = meters.find(
    meter => meter.meterPosition === "end"
  );

  if (!startMeter || !endMeter) {
    throw new Error(
      `Pipe ${pipeId} must have both start and end monitoring meters.`
    );
  }

  const [
    previousInlet,
    previousOutlet
  ] = await Promise.all([
    getLatestPipeMeterReading(startMeter.meterId),
    getLatestPipeMeterReading(endMeter.meterId)
  ]);

  const intervalSeconds =
    (intervalEndMs - intervalStartMs) / 1000;

  if (intervalSeconds <= 0) {
    throw new Error(
      `Invalid interval for pipe ${pipeId}.`
    );
  }

  const inletVolume = roundVolume(inletVolumeLitres);
  const outletVolume = roundVolume(outletVolumeLitres);

  const inletFlowRate = Number(
    ((inletVolume / intervalSeconds) * 60).toFixed(2)
  );

  const outletFlowRate = Number(
    ((outletVolume / intervalSeconds) * 60).toFixed(2)
  );

  const inletTotal = roundVolume(
    (previousInlet?.totalConsumption ?? 0) + inletVolume
  );

  const outletTotal = roundVolume(
    (previousOutlet?.totalConsumption ?? 0) + outletVolume
  );

  const inletPulseCount =
    (previousInlet?.pulseCount ?? 0) +
    Math.round(inletVolume * PULSES_PER_LITRE);

  const outletPulseCount =
    (previousOutlet?.pulseCount ?? 0) +
    Math.round(outletVolume * PULSES_PER_LITRE);

  const inletReading: PipeMeterReading = {
    meterId: startMeter.meterId,
    pipeId,
    meterPosition: "start",

    flowRate: inletFlowRate,
    totalConsumption: inletTotal,
    pulseCount: inletPulseCount,
    targetFlowRate: inletFlowRate,

    intervalVolumeLitres: inletVolume,
    intervalStartMs,
    intervalEndMs,

    dataSource: "simulated",
    status: "online",
    updatedAtMs: intervalEndMs
  };

  const outletReading: PipeMeterReading = {
    meterId: endMeter.meterId,
    pipeId,
    meterPosition: "end",

    flowRate: outletFlowRate,
    totalConsumption: outletTotal,
    pulseCount: outletPulseCount,
    targetFlowRate: outletFlowRate,

    intervalVolumeLitres: outletVolume,
    intervalStartMs,
    intervalEndMs,

    dataSource: "simulated",
    status: "online",
    updatedAtMs: intervalEndMs
  };

  await savePipeMeterReadingsAtomically(
    inletReading,
    outletReading
  );

  return [
    inletReading,
    outletReading
  ];
}

// Generate pipe readings from synchronized building demand records.
export async function simulateAllPipeMeters(
  demandRecords: BuildingDemandRecord[],
  intervalStartMs: number,
  intervalEndMs: number
): Promise<PipeMeterReading[]> {

  if (demandRecords.length !== 40) {
    throw new Error(
      `Expected 40 building demand records. Received ${demandRecords.length}.`
    );
  }

  const tankIds = [
    ...new Set(demandRecords.map(record => record.tankId))
  ];

  if (tankIds.length !== 4) {
    throw new Error(
      `Expected demand records for 4 tanks. Found ${tankIds.length}.`
    );
  }

  // Calculate all tank pipe flows before saving any readings.
  const allFlows = tankIds.flatMap(tankId =>
    aggregateTankPipeFlows(
      tankId,
      demandRecords,
      intervalStartMs,
      intervalEndMs
    )
  );

  const activeMeters = getAllPipeMeters().filter(
    meter => meter.isActive
  );

  const activePipeIds = new Set(
    activeMeters.map(meter => meter.pipeId)
  );

  const flowByPipeId = new Map(
    allFlows.map(flow => [flow.pipeId, flow])
  );

  if (flowByPipeId.size !== allFlows.length) {
    throw new Error(
      "Duplicate pipe flow calculations were generated."
    );
  }

  if (flowByPipeId.size !== activePipeIds.size) {
    throw new Error(
      `Pipe flow count mismatch. Calculated ${flowByPipeId.size}, active ${activePipeIds.size}.`
    );
  }

  for (const pipeId of activePipeIds) {
    if (!flowByPipeId.has(pipeId)) {
      throw new Error(
        `No calculated flow found for active pipe ${pipeId}.`
      );
    }
  }

  const readings = await Promise.all(
    [...activePipeIds].map(pipeId => {
      const flow = flowByPipeId.get(pipeId)!;

      return simulatePipe(
        pipeId,
        flow.inletVolumeLitres,
        flow.outletVolumeLitres,
        intervalStartMs,
        intervalEndMs
      );
    })
  );

  return readings.flat();
}
