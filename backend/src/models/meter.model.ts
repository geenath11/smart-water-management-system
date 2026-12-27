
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
<<<<<<< Updated upstream
=======
export interface BuildingDemandRecord {
  buildingId: string;
  meterId: string;
  tankId: string;

  requestedDemandLitres: number;
  actualSuppliedLitres: number;
  actualConsumptionLitres: number;
  unmetDemandLitres: number;

  supplyAvailable: boolean;

  intervalStartMs: number;
  intervalEndMs: number;

  dataSource: "simulated";
  recordedAtMs: number;
}
export type PipeMeterPosition = "start" | "end";

export interface PipeMeterReading {
  meterId: string;
  pipeId: string;
  meterPosition: PipeMeterPosition;

  flowRate: number;
  totalConsumption: number;
  pulseCount: number;
  targetFlowRate: number;

  dataSource: MeterDataSource;
  status: MeterStatus;

  updatedAtMs: number;
  intervalVolumeLitres: number;
  intervalStartMs: number;
  intervalEndMs: number;
}

export type PipeWaterLossStatus =
  | "normal"
  | "possible_loss"
  | "no_flow"
  | "invalid"
  | "unavailable";

export interface PipeMonitoringRecord {
  pipeId: string;

  inletMeterId: string;
  outletMeterId: string;

  inletVolumeLitres: number | null;
  outletVolumeLitres: number | null;

  unaccountedWaterLitres: number | null;
  unaccountedWaterPercentage: number | null;
  status: PipeWaterLossStatus;

  intervalStartMs: number | null;
  intervalEndMs: number | null;

  dataSource: MeterDataSource | null;
  recordedAtMs: number;
}
>>>>>>> Stashed changes
