
import { meterReadingSchema } from "../validators/meter.validator.js";

import { getMeterById } from "./meterRegistry.service.js";

export function validateMeterReading(input: unknown) {
  const result = meterReadingSchema.safeParse(input);

  if (!result.success) {
    return {
      valid: false,
      message: "Invalid meter reading.",
      errors: result.error.flatten()
    };
  }

  const reading = result.data;

  const meter = getMeterById(reading.meterId);

  if (!meter) {
    return {
      valid: false,
      message: `Meter ${reading.meterId} was not found.`
    };
  }

  if (!meter.isActive) {
    return {
      valid: false,
      message: `Meter ${reading.meterId} is inactive.`
    };
  }

  if (meter.dataSource !== reading.dataSource) {
    return {
      valid: false,
      message: "Meter data source does not match the registered meter."
    };
  }

  return {
    valid: true,
    message: "Meter reading is valid.",
    data: {
      ...reading,
      buildingId: meter.buildingId,
      tankId: meter.tankId
    }
  };
}
