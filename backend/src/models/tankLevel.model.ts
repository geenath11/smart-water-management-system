
export interface TankLevelConfig {
  tankId: string;

  // Maximum storage capacity in litres.
  capacityLitres: number;

  // Known water volume when estimation starts.
  initialVolumeLitres: number;

  // Consumption recorded when estimation starts.
  baselineMeterConsumption: Record<string, number>;

  initializedAtMs: number;
}

export type TankLevelStatus =
  | "normal"
  | "low"
  | "critical"
  | "empty"
  | "unknown";

export interface TankLevelEstimate {
  tankId: string;

  capacityLitres: number;
  initialVolumeLitres: number;

  estimatedConsumptionLitres: number;
  estimatedRemainingLitres: number;
  estimatedLevelPercentage: number;

  status: TankLevelStatus;

  estimationType: "consumption_based";
  isEstimated: true;

  lastUpdatedAtMs: number | null;
}
