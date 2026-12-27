
export type InletSupplyMode =
  | "normal"
  | "reduced"
  | "interruption"
  | "refilling";

export interface InletSimulationConfig {
  tankId: string;
  mode: InletSupplyMode;
  minFlowRate: number;
  maxFlowRate: number;
  updatedAtMs: number;
}
