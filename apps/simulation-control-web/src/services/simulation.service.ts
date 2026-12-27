
import { apiRequest } from "./api";

import type {
  SimulationStatus,
  SimulationActionResponse,
  SimulationType,
} from "../types/simulation.types";

export async function getSimulationStatus(): Promise<SimulationStatus> {
  const response = await apiRequest<SimulationStatus>(
    "/simulations/status"
  );

  return response.data;
}

export async function startSimulation(
  type: SimulationType
): Promise<SimulationActionResponse> {
  const response = await apiRequest<SimulationActionResponse>(
    `/simulations/${type}/start`,
    { method: "POST" }
  );

  return response.data;
}

export async function stopSimulation(
  type: SimulationType
): Promise<SimulationActionResponse> {
  const response = await apiRequest<SimulationActionResponse>(
    `/simulations/${type}/stop`,
    { method: "POST" }
  );

  return response.data;
}
