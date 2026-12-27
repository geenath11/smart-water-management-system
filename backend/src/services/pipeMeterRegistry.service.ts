import {
  getPipeMonitoringMeters
} from "./pipeNetworkRegistry.service.js";

export interface PipeMeterInfo {
  meterId: string;
  pipeId: string;
  meterPosition: "start" | "end";
  dataSource: "simulated";
  isActive: boolean;
}

// Build the registry from the existing pipe-network configuration.
const pipeMeters: PipeMeterInfo[] =
  getPipeMonitoringMeters().map(meter => ({
    meterId: meter.meterId,
    pipeId: meter.pipeId,
    meterPosition: meter.position,
    dataSource: "simulated",
    isActive: true
  }));

// Retrieve all registered pipe meters.
export function getAllPipeMeters(): PipeMeterInfo[] {
  return pipeMeters;
}

// Retrieve one pipe meter by its ID.
export function getPipeMeterById(
  meterId: string
): PipeMeterInfo | undefined {
  return pipeMeters.find(
    meter => meter.meterId === meterId
  );
}

// Retrieve all monitoring meters associated with a pipe.
export function getPipeMetersByPipeId(
  pipeId: string
): PipeMeterInfo[] {
  return pipeMeters.filter(
    meter => meter.pipeId === pipeId
  );
}