import {
  getAllPipeMeters,
  getPipeMetersByPipeId
} from "./pipeMeterRegistry.service.js";

import {
  getLatestPipeMeterReading,
  savePipeMonitoringRecord
} from "./meterData.service.js";

import {
  calculatePipeWaterLoss
} from "../utils/pipeWaterLoss.js";

import type {
  PipeMeterReading,
  PipeMonitoringRecord
} from "../models/meter.model.js";

const MAX_READING_AGE_MS = 15000;

function createUnavailableRecord(
  pipeId: string,
  inletMeterId: string,
  outletMeterId: string,
  now: number
): PipeMonitoringRecord {
  return {
    pipeId,
    inletMeterId,
    outletMeterId,

    inletVolumeLitres: null,
    outletVolumeLitres: null,

    unaccountedWaterLitres: null,
    unaccountedWaterPercentage: null,

    status: "unavailable",

    intervalStartMs: null,
    intervalEndMs: null,

    dataSource: null,
    recordedAtMs: now
  };
}

function isReadingUsable(
  reading: PipeMeterReading | null,
  now: number
): reading is PipeMeterReading {
  if (!reading) {
    return false;
  }

  const ageMs = now - reading.updatedAtMs;

  return (
    reading.status === "online" &&
    Number.isFinite(reading.updatedAtMs) &&
    ageMs >= 0 &&
    ageMs <= MAX_READING_AGE_MS &&
    Number.isFinite(reading.intervalVolumeLitres) &&
    reading.intervalVolumeLitres >= 0
  );
}

// Monitor one pipe using its start and end meters.
export async function monitorPipe(
  pipeId: string
): Promise<PipeMonitoringRecord> {

  const now = Date.now();

  const meters = getPipeMetersByPipeId(pipeId);

  const startMeter = meters.find(
    meter => meter.meterPosition === "start"
  );

  const endMeter = meters.find(
    meter => meter.meterPosition === "end"
  );

  if (!startMeter || !endMeter) {
    throw new Error(
      `Pipe ${pipeId} must have both monitoring meters.`
    );
  }

  const [
    inletReading,
    outletReading
  ] = await Promise.all([
    getLatestPipeMeterReading(startMeter.meterId),
    getLatestPipeMeterReading(endMeter.meterId)
  ]);

  let record: PipeMonitoringRecord;

  const unavailable =
    !isReadingUsable(inletReading, now) ||
    !isReadingUsable(outletReading, now);

  if (unavailable) {
    record = createUnavailableRecord(
      pipeId,
      startMeter.meterId,
      endMeter.meterId,
      now
    );
  } else {
    const inlet = inletReading;
    const outlet = outletReading;

    // Both readings must represent exactly the same interval.
    const sameInterval =
      inlet.intervalStartMs === outlet.intervalStartMs &&
      inlet.intervalEndMs === outlet.intervalEndMs &&
      inlet.updatedAtMs === outlet.updatedAtMs;

    // Do not compare readings from different data sources.
    const sameDataSource =
      inlet.dataSource === outlet.dataSource;

    const validInterval =
      Number.isFinite(inlet.intervalStartMs) &&
      Number.isFinite(outlet.intervalEndMs) &&
      inlet.intervalEndMs > inlet.intervalStartMs &&
      outlet.intervalEndMs > outlet.intervalStartMs;

    if (
      !sameInterval ||
      !sameDataSource ||
      !validInterval
    ) {
      record = createUnavailableRecord(
        pipeId,
        startMeter.meterId,
        endMeter.meterId,
        now
      );
    } else {
      const calculation = calculatePipeWaterLoss({
        inletVolumeLitres: inlet.intervalVolumeLitres,
        outletVolumeLitres: outlet.intervalVolumeLitres
      });

      record = {
        pipeId,
        inletMeterId: inlet.meterId,
        outletMeterId: outlet.meterId,

        inletVolumeLitres:
          calculation.inletVolumeLitres,

        outletVolumeLitres:
          calculation.outletVolumeLitres,

        unaccountedWaterLitres:
          calculation.unaccountedWaterLitres,

        unaccountedWaterPercentage:
          calculation.unaccountedWaterPercentage,

        status: calculation.status,

        intervalStartMs: inlet.intervalStartMs,
        intervalEndMs: inlet.intervalEndMs,

        dataSource: inlet.dataSource,
        recordedAtMs: now
      };
    }
  }

  await savePipeMonitoringRecord(record);

  return record;
}

// Monitor all registered pipes that have active monitoring meters.
export async function monitorAllPipes():
  Promise<PipeMonitoringRecord[]> {

  const activeMeters = getAllPipeMeters().filter(
    meter => meter.isActive
  );

  const pipeIds = [
    ...new Set(
      activeMeters.map(meter => meter.pipeId)
    )
  ];

  return Promise.all(
    pipeIds.map(pipeId => monitorPipe(pipeId))
  );
}