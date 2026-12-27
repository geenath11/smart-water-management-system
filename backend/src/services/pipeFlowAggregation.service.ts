
import type { BuildingDemandRecord } from "../models/meter.model.js";

import {
  getPipeNetworkByTankId
} from "./pipeNetworkRegistry.service.js";

import {
  getPipeOperationalStatus
} from "./pipeNetworkState.service.js";

import {
  getSimulatedPipeLossFraction
} from "./pipeLeakageSimulationConfig.service.js";

export interface PipeIntervalFlow {
  pipeId: string;
  inletVolumeLitres: number;
  outletVolumeLitres: number;
  inletFlowRateLpm: number;
  outletFlowRateLpm: number;
  intervalStartMs: number;
  intervalEndMs: number;
}

// Calculate the required inlet volume after accounting for pipe leakage.
function calculateInletVolume(
  outletVolumeLitres: number,
  lossFraction: number
): number {
  if (outletVolumeLitres <= 0) return 0;

  return outletVolumeLitres / (1 - lossFraction);
}

// Convert interval volume into litres per minute.
function calculateFlowRate(
  volumeLitres: number,
  intervalSeconds: number
): number {
  return (volumeLitres / intervalSeconds) * 60;
}

// Check whether water can flow through the pipe.
function isPipeOperational(pipeId: string): boolean {
  const status = getPipeOperationalStatus(pipeId);

  return status.upstreamAvailable && status.downstreamAvailable;
}

export function aggregateTankPipeFlows(
  tankId: string,
  demandRecords: BuildingDemandRecord[],
  intervalStartMs: number,
  intervalEndMs: number
): PipeIntervalFlow[] {

  // Validate simulation interval.
  if (
    !Number.isFinite(intervalStartMs) ||
    !Number.isFinite(intervalEndMs) ||
    intervalEndMs <= intervalStartMs
  ) {
    throw new Error(`Invalid simulation interval for ${tankId}.`);
  }

  const network = getPipeNetworkByTankId(tankId);

  if (!network) {
    throw new Error(`No pipe network configured for ${tankId}.`);
  }

  const intervalSeconds =
    (intervalEndMs - intervalStartMs) / 1000;

  // Identify all building connection nodes.
  const buildingConnections = network.nodes.filter(
    node => node.nodeType === "building_connection"
  );

  if (buildingConnections.length !== 10) {
    throw new Error(
      `${tankId} must have exactly 10 building connections. Found ${buildingConnections.length}.`
    );
  }

  // Validate demand records for this tank.
  const tankDemandRecords = demandRecords.filter(
    record => record.tankId === tankId
  );

  const demandByMeterId = new Map<string, BuildingDemandRecord>();

  for (const record of tankDemandRecords) {
    if (demandByMeterId.has(record.meterId)) {
      throw new Error(
        `Duplicate demand record for meter ${record.meterId}.`
      );
    }

    demandByMeterId.set(record.meterId, record);
  }

  const buildingDemand = new Map<string, number>();

  // Validate every building's demand record.
  for (const connection of buildingConnections) {
    if (!connection.buildingId || !connection.meterId) {
      throw new Error(
        `Invalid building connection node ${connection.nodeId}.`
      );
    }

    const record = demandByMeterId.get(connection.meterId);

    if (!record) {
      throw new Error(
        `Missing demand record for building ${connection.buildingId}.`
      );
    }

    if (
      record.dataSource !== "simulated" ||
      record.intervalStartMs !== intervalStartMs ||
      record.intervalEndMs !== intervalEndMs ||
      record.recordedAtMs !== intervalEndMs ||
      !Number.isFinite(record.actualSuppliedLitres) ||
      record.actualSuppliedLitres < 0
    ) {
      throw new Error(
        `Invalid or mismatched demand record for ${connection.buildingId}.`
      );
    }

    buildingDemand.set(
      connection.buildingId,
      record.actualSuppliedLitres
    );
  }

  if (demandByMeterId.size !== buildingConnections.length) {
    throw new Error(
      `Unexpected demand records found for ${tankId}.`
    );
  }

  // Find the main pipe.
  const mainPipes = network.pipes.filter(
    pipe => pipe.pipeType === "main"
  );

  if (mainPipes.length !== 1) {
    throw new Error(
      `${tankId} must have exactly one main pipe.`
    );
  }

  // Find the three branch pipes.
  const branchPipes = network.pipes.filter(
    pipe => pipe.pipeType === "branch"
  );

  if (branchPipes.length !== 3) {
    throw new Error(
      `${tankId} must have exactly three branch pipes.`
    );
  }

  const flows: PipeIntervalFlow[] = [];

  // Total volume required at the outlet of the main pipe.
  let totalMainOutletVolume = 0;

  // --------------------------------------------------
  // BRANCH PIPE FLOW CALCULATION
  // --------------------------------------------------

  for (const branchPipe of branchPipes) {

    const branchOperational = isPipeOperational(
      branchPipe.pipeId
    );

    let branchOutletVolume = 0;

    // Find building service pipes connected to this branch.
    const servicePipes = network.pipes.filter(
      pipe =>
        pipe.pipeType === "service" &&
        pipe.fromNodeId === branchPipe.toNodeId
    );

    if (servicePipes.length === 0) {
      throw new Error(
        `No building service pipes found for ${branchPipe.pipeId}.`
      );
    }

    // Aggregate building demand supplied by this branch.
    for (const servicePipe of servicePipes) {

      const connection = buildingConnections.find(
        node => node.nodeId === servicePipe.toNodeId
      );

      if (!connection?.buildingId) {
        throw new Error(
          `Invalid building connection for ${servicePipe.pipeId}.`
        );
      }

      branchOutletVolume +=
        buildingDemand.get(connection.buildingId) ?? 0;
    }

    // A closed or unavailable branch cannot carry water.
    if (!branchOperational) {
      branchOutletVolume = 0;
    }

    // Get leakage configuration for this specific branch.
    const branchLossFraction =
      getSimulatedPipeLossFraction(branchPipe.pipeId);

    // Calculate branch inlet volume after leakage.
    const branchInletVolume = calculateInletVolume(
      branchOutletVolume,
      branchLossFraction
    );

    // Main pipe must supply the branch's inlet requirement.
    totalMainOutletVolume += branchInletVolume;

    flows.push({
      pipeId: branchPipe.pipeId,

      inletVolumeLitres: branchInletVolume,
      outletVolumeLitres: branchOutletVolume,

      inletFlowRateLpm: calculateFlowRate(
        branchInletVolume,
        intervalSeconds
      ),

      outletFlowRateLpm: calculateFlowRate(
        branchOutletVolume,
        intervalSeconds
      ),

      intervalStartMs,
      intervalEndMs
    });
  }

  // --------------------------------------------------
  // MAIN PIPE FLOW CALCULATION
  // --------------------------------------------------

  const mainPipe = mainPipes[0];

  const mainOperational = isPipeOperational(
    mainPipe.pipeId
  );

  // A closed or unavailable main pipe cannot supply its branches.
  if (!mainOperational) {
    totalMainOutletVolume = 0;
  }

  // Get leakage configuration for this specific main pipe.
  const mainLossFraction =
    getSimulatedPipeLossFraction(mainPipe.pipeId);

  // Calculate main pipe inlet volume after leakage.
  const mainInletVolume = calculateInletVolume(
    totalMainOutletVolume,
    mainLossFraction
  );

  flows.push({
    pipeId: mainPipe.pipeId,

    inletVolumeLitres: mainInletVolume,
    outletVolumeLitres: totalMainOutletVolume,

    inletFlowRateLpm: calculateFlowRate(
      mainInletVolume,
      intervalSeconds
    ),

    outletFlowRateLpm: calculateFlowRate(
      totalMainOutletVolume,
      intervalSeconds
    ),

    intervalStartMs,
    intervalEndMs
  });

  return flows;
}
