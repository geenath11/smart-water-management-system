
import { z } from "zod";

const buildingCategories = [
  "academic",
  "laboratory",
  "library",
  "cafeteria",
  "auditorium",
  "hostel",
  "administrative",
  "sports",
  "other"
] as const;

const buildingSchema = z.object({
  buildingId: z.string().min(1),
  buildingName: z.string().min(1),
  tankId: z.string().min(1),
  meterId: z.string().min(1),

  category: z.enum(buildingCategories),

  occupancyCapacity: z.number().positive().nullable(),

  dataSource: z.enum(["physical", "simulated"]),

  isActive: z.boolean(),

  description: z.string().nullable()
});

const tankSchema = z.object({
  tankId: z.string().min(1),
  type: z.string().min(1),
  capacityLitres: z.number().positive().nullable(),
  dataSource: z.enum(["physical", "simulated"])
});


export const buildingRegistrySchema = z.object({
  university: z.string().min(1),

  simulation: z.object({
    enabled: z.boolean(),
    mode: z.enum(["hybrid", "simulation_only", "physical_only"]),
    updateIntervalSeconds: z.number().int().positive(),
    historyIntervalSeconds: z.number().int().positive()
  }),

  mainTank: tankSchema,

  buildings: z.array(buildingSchema).length(40)
}).superRefine((registry, ctx) => {
  const buildingIds = registry.buildings.map(
    (building) => building.buildingId
  );

  const meterIds = registry.buildings.map(
    (building) => building.meterId
  );

  // Check duplicate building IDs.
  if (new Set(buildingIds).size !== buildingIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["buildings"],
      message: "Duplicate building IDs detected."
    });
  }

  // Check duplicate meter IDs.
  if (new Set(meterIds).size !== meterIds.length) {
    ctx.addIssue({
      code: "custom",
      path: ["buildings"],
      message: "Duplicate meter IDs detected."
    });
  }

  // Check tank assignments and building counts.
  const allowedTanks = [
    "TANK_01",
    "TANK_02",
    "TANK_03",
    "TANK_04"
  ];

  for (const tankId of allowedTanks) {
    const count = registry.buildings.filter(
      (building) => building.tankId === tankId
    ).length;

    if (count !== 10) {
      ctx.addIssue({
        code: "custom",
        path: ["buildings"],
        message: `${tankId} must have exactly 10 buildings. Found ${count}.`
      });
    }
  }

  registry.buildings.forEach((building, index) => {
    if (!allowedTanks.includes(building.tankId)) {
      ctx.addIssue({
        code: "custom",
        path: ["buildings", index, "tankId"],
        message: `Invalid tank assignment: ${building.tankId}`
      });
    }
  });
});

