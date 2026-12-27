
import { realtimeDatabase } from "../config/firebase.js";
import type {
  MeterReading,
  MeterHistoryRecord,
  InletMeterReading,
<<<<<<< Updated upstream
  InletMeterHistoryRecord
} from "../models/meter.model.js";

// Firebase database references.
=======
  InletMeterHistoryRecord,
  BuildingDemandRecord,
  PipeMeterReading,
  PipeMonitoringRecord
} from "../models/meter.model.js";

const buildingDemandRef = realtimeDatabase.ref(
  "water_management/building_demand"
);
>>>>>>> Stashed changes
const latestMetersRef = realtimeDatabase.ref(
  "water_management/water_meters"
);

const meterHistoryRef = realtimeDatabase.ref(
  "water_management/meter_history"
);
const latestInletMetersRef = realtimeDatabase.ref(
  "water_management/inlet_meters"
);

const inletMeterHistoryRef = realtimeDatabase.ref(
  "water_management/inlet_meter_history"
);
<<<<<<< Updated upstream
=======
const pipeMetersRef = realtimeDatabase.ref(
  "water_management/pipe_meters"
);

const pipeMeterHistoryRef = realtimeDatabase.ref(
  "water_management/pipe_meter_history"
);

const pipeMonitoringRef = realtimeDatabase.ref(
  "water_management/pipe_monitoring"
);

const pipeMonitoringHistoryRef = realtimeDatabase.ref(
  "water_management/pipe_monitoring_history"
);
>>>>>>> Stashed changes
// Retrieve the latest reading of a meter.
export async function getLatestMeterReading(
  meterId: string
): Promise<MeterReading | null> {
  const snapshot = await latestMetersRef
    .child(meterId)
    .child("latest")
    .get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as MeterReading;
}

// Retrieve latest readings of all meters.
export async function getAllLatestMeterReadings() {
  const snapshot = await latestMetersRef
    .get();

  if (!snapshot.exists()) {
    return {};
  }

  return snapshot.val();
}

// Save a latest meter reading.
export async function saveLatestMeterReading(
  reading: MeterReading
): Promise<void> {
  await latestMetersRef
    .child(reading.meterId)
    .child("latest")
    .set(reading);
}
<<<<<<< Updated upstream
=======
// Atomically save both pipe-meter readings and their history records.
export async function savePipeMeterReadingsAtomically(
  inletReading: PipeMeterReading,
  outletReading: PipeMeterReading
): Promise<void> {
  if (
    inletReading.pipeId !== outletReading.pipeId ||
    inletReading.updatedAtMs !== outletReading.updatedAtMs ||
    inletReading.intervalStartMs !== outletReading.intervalStartMs ||
    inletReading.intervalEndMs !== outletReading.intervalEndMs ||
    inletReading.dataSource !== outletReading.dataSource
  ) {
    throw new Error(
      "Pipe meter readings must belong to the same monitoring interval."
    );
  }

  const updates: Record<string, PipeMeterReading> = {};

  // Latest readings.
  updates[
    `water_management/pipe_meters/${inletReading.meterId}/latest`
  ] = inletReading;

  updates[
    `water_management/pipe_meters/${outletReading.meterId}/latest`
  ] = outletReading;

  // Historical readings.
  updates[
    `water_management/pipe_meter_history/${inletReading.meterId}/${inletReading.updatedAtMs}`
  ] = inletReading;

  updates[
    `water_management/pipe_meter_history/${outletReading.meterId}/${outletReading.updatedAtMs}`
  ] = outletReading;

  // All four paths are updated atomically.
  await realtimeDatabase.ref().update(updates);
}
>>>>>>> Stashed changes

// Save a historical meter reading.
export async function saveMeterHistory(
  reading: MeterReading
): Promise<void> {
  const historyRecord: MeterHistoryRecord = {
    flowRate: reading.flowRate,
    totalConsumption: reading.totalConsumption,
    pulseCount: reading.pulseCount,
    dataSource: reading.dataSource,
    recordedAtMs: reading.updatedAtMs
  };

  await meterHistoryRef
    .child(reading.meterId)
    .child(String(reading.updatedAtMs))
    .set(historyRecord);
}

// Retrieve historical records for a meter.
export async function getMeterHistory(
  meterId: string,
  limit = 100
) {
  const snapshot = await meterHistoryRef
    .child(meterId)
    .orderByChild("recordedAtMs")
    .limitToLast(limit)
    .get();

  if (!snapshot.exists()) {
    return [];
  }

  return Object.values(snapshot.val()) as MeterHistoryRecord[];
}

// Retrieve historical records for an inlet meter.

export async function getInletMeterHistory(
  meterId: string,
  limit = 100
): Promise<InletMeterHistoryRecord[]> {
  const snapshot = await realtimeDatabase
    .ref(`water_management/inlet_meter_history/${meterId}`)
    .orderByChild("recordedAtMs")
    .limitToLast(limit)
    .get();

  if (!snapshot.exists()) {
    return [];
  }

  return Object.values(
    snapshot.val()
  ) as InletMeterHistoryRecord[];
}


export async function getLatestInletMeterReading(
  meterId: string
): Promise<InletMeterReading | null> {
  const snapshot = await latestInletMetersRef
    .child(meterId)
    .child("latest")
    .get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as InletMeterReading;
}

export async function getAllLatestInletMeterReadings():
  Promise<Record<string, { latest: InletMeterReading }> | null> {

  const snapshot = await latestInletMetersRef.get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as Record<
    string,
    { latest: InletMeterReading }
  >;
}

export async function saveLatestInletMeterReading(
  reading: InletMeterReading
): Promise<void> {
  await latestInletMetersRef
    .child(reading.meterId)
    .child("latest")
    .set(reading);
}

export async function saveInletMeterHistory(
  reading: InletMeterReading
): Promise<void> {
  const historyRecord: InletMeterHistoryRecord = {
    flowRate: reading.flowRate,
    totalConsumption: reading.totalConsumption,
    pulseCount: reading.pulseCount,
    dataSource: reading.dataSource,
    recordedAtMs: reading.updatedAtMs
  };

  await inletMeterHistoryRef
    .child(reading.meterId)
    .child(String(reading.updatedAtMs))
    .set(historyRecord);
}
<<<<<<< Updated upstream
=======
// Save an interval-level building demand record.
export async function saveBuildingDemandRecord(
  record: BuildingDemandRecord
): Promise<void> {
  await buildingDemandRef
    .child(record.meterId)
    .child(String(record.recordedAtMs))
    .set(record);
}

// Retrieve the latest building-demand record for a meter.
export async function getLatestBuildingDemandRecord(
  meterId: string
): Promise<BuildingDemandRecord | null> {
  const snapshot = await buildingDemandRef
    .child(meterId)
    .orderByChild("recordedAtMs")
    .limitToLast(1)
    .get();

  if (!snapshot.exists()) {
    return null;
  }

  const records = Object.values(
    snapshot.val()
  ) as BuildingDemandRecord[];

  return records[0] ?? null;
}
// Atomically save the latest meter reading and its demand record.
export async function saveMeterReadingAndDemandRecord(
  reading: MeterReading,
  demandRecord: BuildingDemandRecord | null
): Promise<void> {
  const updates: Record<string, unknown> = {};

  // Always update the latest meter reading.
  updates[
    `water_management/water_meters/${reading.meterId}/latest`
  ] = reading;

  // Save demand only when a record is provided.
  if (demandRecord) {
    updates[
      `water_management/building_demand/${demandRecord.meterId}/${demandRecord.recordedAtMs}`
    ] = demandRecord;
  }

  // Apply all updates atomically.
  await realtimeDatabase.ref().update(updates);
}
// Retrieve the latest reading of a pipe meter.
export async function getLatestPipeMeterReading(
  meterId: string
): Promise<PipeMeterReading | null> {
  const snapshot = await pipeMetersRef
    .child(meterId)
    .child("latest")
    .get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as PipeMeterReading;
}

// Retrieve latest readings of all pipe meters.
export async function getAllLatestPipeMeterReadings():
  Promise<Record<string, { latest: PipeMeterReading }> | null> {

  const snapshot = await pipeMetersRef.get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as Record<
    string,
    { latest: PipeMeterReading }
  >;
}

// Save the latest pipe-meter reading.
export async function saveLatestPipeMeterReading(
  reading: PipeMeterReading
): Promise<void> {
  await pipeMetersRef
    .child(reading.meterId)
    .child("latest")
    .set(reading);
}

// Save a historical pipe-meter reading.
export async function savePipeMeterHistory(
  reading: PipeMeterReading
): Promise<void> {
  await pipeMeterHistoryRef
    .child(reading.meterId)
    .child(String(reading.updatedAtMs))
    .set(reading);
}

// Retrieve historical readings of a pipe meter.
export async function getPipeMeterHistory(
  meterId: string,
  limit = 100
): Promise<PipeMeterReading[]> {
  const snapshot = await pipeMeterHistoryRef
    .child(meterId)
    .orderByChild("updatedAtMs")
    .limitToLast(limit)
    .get();

  if (!snapshot.exists()) {
    return [];
  }

  return Object.values(
    snapshot.val()
  ) as PipeMeterReading[];
}
// Retrieve the latest monitoring result for a pipe.
export async function getLatestPipeMonitoringRecord(
  pipeId: string
): Promise<PipeMonitoringRecord | null> {
  const snapshot = await pipeMonitoringRef
    .child(pipeId)
    .child("latest")
    .get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as PipeMonitoringRecord;
}

// Retrieve monitoring results for all monitored pipes.
export async function getAllLatestPipeMonitoringRecords():
  Promise<Record<string, { latest: PipeMonitoringRecord }> | null> {

  const snapshot = await pipeMonitoringRef.get();

  if (!snapshot.exists()) {
    return null;
  }

  return snapshot.val() as Record<
    string,
    { latest: PipeMonitoringRecord }
  >;
}

// Save the latest result and its historical record atomically.
export async function savePipeMonitoringRecord(
  record: PipeMonitoringRecord
): Promise<void> {
  const updates: Record<string, unknown> = {};

  updates[
    `water_management/pipe_monitoring/${record.pipeId}/latest`
  ] = record;

  updates[
    `water_management/pipe_monitoring_history/${record.pipeId}/${record.recordedAtMs}`
  ] = record;

  await realtimeDatabase.ref().update(updates);
}

// Retrieve historical monitoring results for a pipe.
export async function getPipeMonitoringHistory(
  pipeId: string,
  limit = 100
): Promise<PipeMonitoringRecord[]> {
  const snapshot = await pipeMonitoringHistoryRef
    .child(pipeId)
    .orderByChild("recordedAtMs")
    .limitToLast(limit)
    .get();

  if (!snapshot.exists()) {
    return [];
  }

  return Object.values(
    snapshot.val()
  ) as PipeMonitoringRecord[];
}
>>>>>>> Stashed changes
