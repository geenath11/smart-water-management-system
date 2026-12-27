export type PipeLeakageScope = "all_tanks" | "tank" | "pipe";

export interface PipeLeakageSimulationConfig {
  enabled: boolean;
  scope: PipeLeakageScope;
  tankId: string | null;
  pipeId: string | null;
  lossPercent: number;
}

export interface AvailableLeakagePipe {
  pipeId: string;
  tankId: string;
  pipeType: string;
}

export interface PipeLeakageConfigResponse {
  configuration: PipeLeakageSimulationConfig;
  availablePipes: AvailableLeakagePipe[];
}