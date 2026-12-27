import { apiRequest } from "./api";
import type {
  TankSummary,
  TankLevelEstimate,
  TankWithLevel,
} from "../types/tank.types";

export async function getTankMonitoring(): Promise<TankSummary[]> {
  const response = await apiRequest<TankSummary[]>("/tanks/monitoring");

  return response.data;
}

export async function getTankLevel(
  tankId: string
): Promise<TankLevelEstimate> {
  const response = await apiRequest<TankLevelEstimate>(
    `/tanks/${encodeURIComponent(tankId)}/level`
  );

  return response.data;
}

export async function getTanksWithLevels(): Promise<TankWithLevel[]> {
  const tanks = await getTankMonitoring();

  return Promise.all(
    tanks.map(async (tank): Promise<TankWithLevel> => {
      try {
        const level = await getTankLevel(tank.tankId);

        return {
          ...tank,
          level,
          levelError: null,
        };
      } catch (error) {
        return {
          ...tank,
          level: null,
          levelError:
            error instanceof Error
              ? error.message
              : "Unable to retrieve tank level.",
        };
      }
    })
  );
}