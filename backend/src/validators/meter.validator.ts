
import { z } from "zod";

export const meterReadingSchema = z.object({
  meterId: z.string().min(1),

  flowRate: z.number().finite().min(0),

  totalConsumption: z.number().finite().min(0),

  pulseCount: z.number().int().min(0),

  targetFlowRate: z.number().finite().min(0),

  dataSource: z.enum(["physical", "simulated"]),

  status: z.enum([
    "online",
    "offline",
    "maintenance"
  ]),

  updatedAtMs: z.number().int().positive()
});

export type MeterReadingInput = z.infer<
  typeof meterReadingSchema
>;
