
import { realtimeDatabase } from "../config/firebase.js";

import {
  getAllInletMeters,
  getInletMeterByTankId
} from "./inletMeterRegistry.service.js";

import type {
  InletSupplyMode,
  InletSimulationConfig
} from "../models/inletSimulationConfig.model.js";

// Firebase location for inlet simulation configurations.
const inletConfigRef = realtimeDatabase.ref(
  "water_management/simulation_config/inlet_supply"
);

// Demonstration flow-rate ranges (litres per minute).
const SUPPLY_MODE_RANGES: Record<
  InletSupplyMode,
  { minFlowRate: number; maxFlowRate: number }
> = {
  normal: {
    minFlowRate: 40,
    maxFlowRate: 50
  },
  reduced: {
    minFlowRate: 20,
    maxFlowRate: 30
  },
  interruption: {
    minFlowRate: 0,
    maxFlowRate: 0
  },
  refilling: {
    minFlowRate: 50,
    maxFlowRate: 60
  }
};

const DEFAULT_MODE: InletSupplyMode = "normal";

const VALID_MODES: InletSupplyMode[] = [
  "normal",
  "reduced",
  "interruption",
  "refilling"
];

// Create a default configuration for a tank.
function createDefaultConfig(
  tankId: string
): InletSimulationConfig {
  const range = SUPPLY_MODE_RANGES[DEFAULT_MODE];

  return {
    tankId,
    mode: DEFAULT_MODE,
    minFlowRate: range.minFlowRate,
    maxFlowRate: range.maxFlowRate,
    updatedAtMs: Date.now()
  };
}

// Check whether a tank exists in the inlet meter registry.
function validateTank(tankId: string): void {
  const tank = getInletMeterByTankId(tankId);

  if (!tank) {
    throw new Error(`Invalid tank ID: ${tankId}`);
  }
}

// Validate the requested supply mode.
function validateMode(
  mode: string
): asserts mode is InletSupplyMode {
  if (!VALID_MODES.includes(mode as InletSupplyMode)) {
    throw new Error(`Invalid inlet supply mode: ${mode}`);
  }
}

// Retrieve one tank's configuration.
// Create its default configuration if it does not exist.
export async function getInletSimulationConfig(
  tankId: string
): Promise<InletSimulationConfig> {
  validateTank(tankId);

  const configRef = inletConfigRef.child(tankId);
  const snapshot = await configRef.get();

  if (snapshot.exists()) {
    return snapshot.val() as InletSimulationConfig;
  }

  const defaultConfig = createDefaultConfig(tankId);

  await configRef.set(defaultConfig);

  return defaultConfig;
}

// Retrieve configurations for all registered inlet tanks.
export async function getAllInletSimulationConfigs():
  Promise<InletSimulationConfig[]> {
  const meters = getAllInletMeters();

  const configs = await Promise.all(
    meters.map(meter =>
      getInletSimulationConfig(meter.tankId)
    )
  );

  return configs;
}

// Update the supply mode for one tank.
export async function updateInletSimulationConfig(
  tankId: string,
  mode: string
): Promise<InletSimulationConfig> {
  validateTank(tankId);
  validateMode(mode);

  const range = SUPPLY_MODE_RANGES[mode];

  const updatedConfig: InletSimulationConfig = {
    tankId,
    mode,
    minFlowRate: range.minFlowRate,
    maxFlowRate: range.maxFlowRate,
    updatedAtMs: Date.now()
  };

  await inletConfigRef
    .child(tankId)
    .set(updatedConfig);

  return updatedConfig;
}
