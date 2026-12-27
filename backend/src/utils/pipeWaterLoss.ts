import type {
  PipeWaterLossStatus
} from "../models/meter.model.js";

export interface PipeWaterLossCalculation {
  inletVolumeLitres: number;
  outletVolumeLitres: number;

  unaccountedWaterLitres: number;
  unaccountedWaterPercentage: number;

  status: PipeWaterLossStatus;
}

interface CalculatePipeWaterLossParams {
  inletVolumeLitres: number;
  outletVolumeLitres: number;

  minimumDifferenceLitres?: number;
  minimumDifferencePercentage?: number;
}

export function calculatePipeWaterLoss({
  inletVolumeLitres,
  outletVolumeLitres,
  minimumDifferenceLitres = 1,
  minimumDifferencePercentage = 5
}: CalculatePipeWaterLossParams): PipeWaterLossCalculation {

  const values = [
    inletVolumeLitres,
    outletVolumeLitres,
    minimumDifferenceLitres,
    minimumDifferencePercentage
  ];

  if (
    values.some(value =>
      !Number.isFinite(value) || value < 0
    )
  ) {
    throw new Error(
      "Pipe water-loss inputs must be finite and non-negative."
    );
  }

  // Outlet volume must not exceed inlet volume
  // beyond a small numerical tolerance.
  if (outletVolumeLitres > inletVolumeLitres + 0.000001) {
    return {
      inletVolumeLitres,
      outletVolumeLitres,
      unaccountedWaterLitres: 0,
      unaccountedWaterPercentage: 0,
      status: "invalid"
    };
  }

  // No water passed through either meter.
  if (inletVolumeLitres === 0) {
    return {
      inletVolumeLitres,
      outletVolumeLitres,
      unaccountedWaterLitres: 0,
      unaccountedWaterPercentage: 0,
      status: "no_flow"
    };
  }

  const unaccountedWaterLitres = Math.max(
    0,
    inletVolumeLitres - outletVolumeLitres
  );

  const unaccountedWaterPercentage =
    (unaccountedWaterLitres / inletVolumeLitres) * 100;

  const possibleLoss =
    unaccountedWaterLitres >= minimumDifferenceLitres &&
    unaccountedWaterPercentage >= minimumDifferencePercentage;

  return {
    inletVolumeLitres,
    outletVolumeLitres,

    unaccountedWaterLitres: Number(
      unaccountedWaterLitres.toFixed(3)
    ),

    unaccountedWaterPercentage: Number(
      unaccountedWaterPercentage.toFixed(2)
    ),

    status: possibleLoss
      ? "possible_loss"
      : "normal"
  };
}