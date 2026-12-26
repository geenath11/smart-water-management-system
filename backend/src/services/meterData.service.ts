
import { realtimeDatabase } from "../config/firebase.js";
import type {
  MeterReading,
  MeterHistoryRecord,
  InletMeterReading,
  InletMeterHistoryRecord
} from "../models/meter.model.js";

// Firebase database references.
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
