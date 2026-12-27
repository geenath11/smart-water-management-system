
import type { Request, Response } from "express";

import {
  getAllValveStates,
  getAllBuildingSupplyStatuses,
  getBuildingSupplyStatus,
  getNetworkOperationalStatus,
  getPipeOperationalStatus,
  setValveState
} from "../services/pipeNetworkState.service.js";

import {
  getAllPipes,
  getAllPipeNetworks
} from "../services/pipeNetworkRegistry.service.js";

// --------------------------------------------------
// NETWORK OPERATIONAL STATUS
// --------------------------------------------------

export function getNetworkStatus(
  _req: Request,
  res: Response
): void {
  res.status(200).json({
    success: true,
    data: getNetworkOperationalStatus()
  });
}

// --------------------------------------------------
// VALVES
// --------------------------------------------------

export function getValves(
  _req: Request,
  res: Response
): void {
  res.status(200).json({
    success: true,
    data: getAllValveStates()
  });
}

export function updateValve(
  req: Request,
  res: Response
): void {
  try {
    const { valveId } = req.params;
    const status: unknown = req.body?.status;

    if (
      typeof valveId !== "string" ||
      !valveId.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid valve ID."
      });
      return;
    }

    if (status !== "open" && status !== "closed") {
      res.status(400).json({
        success: false,
        message:
          "Invalid valve status. Allowed values: open, closed."
      });
      return;
    }

    const updatedValve = setValveState(
      valveId,
      status
    );

    res.status(200).json({
      success: true,
      message: `Valve ${valveId} ${status} successfully.`,
      data: {
        ...updatedValve,
        networkStatus: getNetworkOperationalStatus()
      }
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Failed to update valve.";

    if (message.startsWith("Unknown valve:")) {
      res.status(404).json({
        success: false,
        message
      });
      return;
    }

    console.error(
      "Failed to update valve:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to update valve."
    });
  }
}

// --------------------------------------------------
// BUILDING SUPPLY
// --------------------------------------------------

export function getBuildingSupplyStatuses(
  _req: Request,
  res: Response
): void {
  res.status(200).json({
    success: true,
    data: getAllBuildingSupplyStatuses()
  });
}

export function getBuildingSupply(
  req: Request,
  res: Response
): void {
  const { buildingId } = req.params;

  if (
    typeof buildingId !== "string" ||
    !buildingId.trim()
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid building ID."
    });
    return;
  }

  try {
    const status = getBuildingSupplyStatus(
      buildingId
    );

    res.status(200).json({
      success: true,
      data: status
    });
  } catch {
    res.status(404).json({
      success: false,
      message:
        `Building connection not found: ${buildingId}`
    });
  }
}

// --------------------------------------------------
// PIPES
// --------------------------------------------------

export function getPipes(
  _req: Request,
  res: Response
): void {
  res.status(200).json({
    success: true,
    data: getAllPipes()
  });
}

export function getPipeStatus(
  req: Request,
  res: Response
): void {
  const { pipeId } = req.params;

  if (
    typeof pipeId !== "string" ||
    !pipeId.trim()
  ) {
    res.status(400).json({
      success: false,
      message: "Invalid pipe ID."
    });
    return;
  }

  try {
    const status = getPipeOperationalStatus(
      pipeId
    );

    res.status(200).json({
      success: true,
      data: status
    });
  } catch {
    res.status(404).json({
      success: false,
      message: `Pipe not found: ${pipeId}`
    });
  }
}

// --------------------------------------------------
// ALL NETWORK TOPOLOGIES
// --------------------------------------------------

export function getNetworkTopology(
  _req: Request,
  res: Response
): void {
  const networks = getAllPipeNetworks().map(
    network => ({
      networkId: network.networkId,
      tankId: network.tankId,
      networkType: network.networkType,
      description: network.description,
      nodes: network.nodes,
      pipes: network.pipes
    })
  );

  res.status(200).json({
    success: true,
    data: {
      totalNetworks: networks.length,
      networks
    }
  });
}
