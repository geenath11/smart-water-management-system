
export interface BuildingSimulationStatus {
  running: boolean;
  starting: boolean;
  cycleRunning: boolean;
}

export interface InletSimulationStatus {
  running: boolean;
  executing: boolean;
}

export interface SimulationStatus {
  building: BuildingSimulationStatus;
  inlet: InletSimulationStatus;
}

export type SimulationType = "building" | "inlet";

export type SimulationAction = "start" | "stop";

export interface SimulationActionResponse {
  running: boolean;
  starting?: boolean;
  executing?: boolean;
  cycleRunning?: boolean;
}
