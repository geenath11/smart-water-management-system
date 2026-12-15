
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

export interface MeterHistoryRecord {
  flowRate: number;
  totalConsumption: number;

  pulseCount: number;

  dataSource: MeterDataSource;

  recordedAtMs: number;
}

export interface SimulationStatus {
  enabled: boolean;

  mode: "hybrid" | "simulation_only" | "physical_only";

  lastUpdatedAtMs: number;

  activeMeterCount: number;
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

export interface InletMeterHistoryRecord {
  flowRate: number;
  totalConsumption: number;

  pulseCount: number;

  dataSource: MeterDataSource;

  recordedAtMs: number;
}
