export interface BuildingDemandCalculation {
  requestedDemandLitres: number;
  actualSuppliedLitres: number;
  actualConsumptionLitres: number;
  unmetDemandLitres: number;
}

interface CalculateBuildingDemandParams {
  requestedFlowRateLpm: number;
  supplyAvailable: boolean;
  elapsedSeconds: number;
}

export function calculateBuildingDemand({
  requestedFlowRateLpm,
  supplyAvailable,
  elapsedSeconds
}: CalculateBuildingDemandParams): BuildingDemandCalculation {
  if (requestedFlowRateLpm < 0 || elapsedSeconds < 0) {
    throw new Error("Flow rate and elapsed time cannot be negative.");
  }

  const requestedDemandLitres =
    requestedFlowRateLpm * elapsedSeconds / 60;

  const actualSuppliedLitres = supplyAvailable
    ? requestedDemandLitres
    : 0;

  const actualConsumptionLitres = actualSuppliedLitres;

  const unmetDemandLitres = Math.max(
    0,
    requestedDemandLitres - actualSuppliedLitres
  );

  return {
    requestedDemandLitres,
    actualSuppliedLitres,
    actualConsumptionLitres,
    unmetDemandLitres
  };
}