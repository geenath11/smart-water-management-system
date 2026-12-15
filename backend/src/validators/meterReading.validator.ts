
import { z } from "zod";

import { getMeterById } from "../services/meterRegistry.service.js";

export const meterReadingSchema = z.object({
  meterId: z.string().min(1),

  buildingId: z.string().min(1),

  tankId: z.string().min(1),

  flowRate: z.number().finite().nonnegative(),

  totalConsumption: z.number().finite().nonnegative(),

  pulseCount: z.number().int().nonnegative(),

  targetFlowRate: z.number().finite().nonnegative(),

  dataSource: z.enum(["physical", "simulated"]),

  status: z.enum(["online", "offline", "maintenance"]),

  updatedAtMs: z.number().int().positive()
});

export function validateMeterReading(input: unknown) {
  // First, validate the reading's data types and values.
  const result = meterReadingSchema.safeParse(input);

  if (!result.success) {
    return {
      valid: false,
      errors: result.error.issues.map(issue => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    };
  }

  const reading = result.data;

  // Find the registered meter.
  const registeredMeter = getMeterById(reading.meterId);

  if (!registeredMeter) {
    return {
      valid: false,
      errors: [{
        field: "meterId",
        message: "This meter is not registered."
      }]
    };
  }

  // Verify that the meter is active.
  if (!registeredMeter.isActive) {
    return {
      valid: false,
      errors: [{
        field: "meterId",
        message: "This meter is currently inactive."
      }]
    };
  }

  // Verify the building assignment.
  if (reading.buildingId !== registeredMeter.buildingId) {
    return {
      valid: false,
      errors: [{
        field: "buildingId",
        message: "The building ID does not match this meter."
      }]
    };
  }

  // Verify the tank assignment.
  if (reading.tankId !== registeredMeter.tankId) {
    return {
      valid: false,
      errors: [{
        field: "tankId",
        message: "The tank ID does not match this meter."
      }]
    };
  }

  // Prevent simulated readings from being submitted
  // for physical meters, and vice versa.
  if (reading.dataSource !== registeredMeter.dataSource) {
    return {
      valid: false,
      errors: [{
        field: "dataSource",
        message: "The data source does not match the registered meter configuration."
      }]
    };
  }

  return {
    valid: true,
    data: reading
  };
}
