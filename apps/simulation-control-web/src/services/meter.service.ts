
import { apiRequest } from "./api";

import type {
  InletMeterReading,
  LatestMeterReadings,
} from "../types/meter.types";

const INLET_METER_IDS = [
  "INLET_TANK_01",
  "INLET_TANK_02",
  "INLET_TANK_03",
  "INLET_TANK_04",
];

export async function getLatestInletReadings():
  Promise<InletMeterReading[]> {
  const response = await apiRequest<LatestMeterReadings>(
    "/readings/latest"
  );

  return INLET_METER_IDS.flatMap((meterId) => {
    const entry = response.data[meterId];
    const reading = entry?.latest;

    if (
      !reading ||
      !("meterType" in reading) ||
      reading.meterType !== "inlet"
    ) {
      return [];
    }

    return [reading];
  });
}
