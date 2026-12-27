
import { apiRequest } from "./api";

import type {
  InletSimulationConfig,
  InletSupplyMode,
} from "../types/inletSimulation.types";

export async function getInletSupplyConfigs():
  Promise<InletSimulationConfig[]> {
  const response = await apiRequest<InletSimulationConfig[]>(
    "/simulations/inlet/config"
  );

  return response.data;
}

export async function updateInletSupplyMode(
  tankId: string,
  mode: InletSupplyMode
): Promise<InletSimulationConfig> {
  const response = await apiRequest<InletSimulationConfig>(
    `/simulations/inlet/config/${tankId}`,
    {
      method: "PUT",
      body: JSON.stringify({ mode }),
    }
  );

  return response.data;
}
