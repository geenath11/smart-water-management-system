
export type MeterDataSource = "physical" | "simulated";

export type MeterStatus =
  | "online"
  | "offline"
  | "maintenance";

export interface MeterReading {
  buildingId: string;
  meterId: string;
  tankId: string;
  flowRate: number;
  totalConsumption: number;
  pulseCount: number;
  targetFlowRate: number;
  dataSource: MeterDataSource;
  status: MeterStatus;
  updatedAtMs: number;
}

export interface InletMeterReading {
  meterId: string;
  tankId: string;
  meterType: "inlet";
  flowRate: number;
  totalConsumption: number;
  pulseCount: number;
  targetFlowRate: number;
  dataSource: MeterDataSource;
  status: MeterStatus;
  updatedAtMs: number;
}

// Each meter ID contains a "latest" reading.
export interface LatestMeterReadingEntry {
  latest: MeterReading | InletMeterReading;
}

// GET /api/readings/latest
export type LatestMeterReadings = Record<
  string,
  LatestMeterReadingEntry
>;
