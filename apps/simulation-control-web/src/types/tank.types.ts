export type TankStatus =
  | "normal"
  | "low"
  | "critical"
  | "empty"
  | "unknown";

export interface TankSummary {
  tankId: string;
  totalMeterCount: number;
  activeMeterCount: number;
  onlineMeterCount: number;
  offlineMeterCount: number;
  maintenanceMeterCount: number;
  noReadingMeterCount: number;
  simulatedMeterCount: number;
  physicalMeterCount: number;
  totalDemandLitresPerMinute: number;
  totalCumulativeConsumptionLitres: number;
  lastUpdatedAtMs: number | null;
}

export interface TankLevelEstimate {
  tankId: string;
  capacityLitres: number | null;
  estimatedInflowLitres: number | null;
  estimatedConsumptionLitres: number | null;
  estimatedRemainingLitres: number | null;
  estimatedLevelPercentage: number | null;
  status: TankStatus;
  estimationType: "water_balance";
  isEstimated: true;
  lastUpdatedAtMs: number | null;
}

export interface TankWithLevel extends TankSummary {
  level: TankLevelEstimate | null;
  levelError: string | null;
}