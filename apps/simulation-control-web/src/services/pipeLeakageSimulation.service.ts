import { apiRequest } from "./api";

import type {
  PipeLeakageConfigResponse,
  PipeLeakageSimulationConfig,
} from "../types/pipeLeakageSimulation.types";

export async function getPipeLeakageConfig(): Promise<PipeLeakageConfigResponse> {
  const response = await apiRequest<PipeLeakageConfigResponse>(
    "/simulations/pipe-leakage"
  );

  return response.data;
}

export async function updatePipeLeakageConfig(
  config: PipeLeakageSimulationConfig
): Promise<PipeLeakageSimulationConfig> {
  const response = await apiRequest<PipeLeakageSimulationConfig>(
    "/simulations/pipe-leakage",
    {
      method: "PUT",
      body: JSON.stringify(config),
    }
  );

  return response.data;
}

export async function disablePipeLeakageSimulation(): Promise<PipeLeakageSimulationConfig> {
  const response = await apiRequest<PipeLeakageSimulationConfig>(
    "/simulations/pipe-leakage/disable",
    {
      method: "POST",
    }
  );

  return response.data;
}