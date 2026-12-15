
export interface InletMeterInfo {
  meterId: string;
  tankId: string;
  meterType: "inlet";
  dataSource: "simulated";
  isActive: boolean;
}

const inletMeters: InletMeterInfo[] = [
  {
    meterId: "INLET_TANK_01",
    tankId: "TANK_01",
    meterType: "inlet",
    dataSource: "simulated",
    isActive: true
  },
  {
    meterId: "INLET_TANK_02",
    tankId: "TANK_02",
    meterType: "inlet",
    dataSource: "simulated",
    isActive: true
  },
  {
    meterId: "INLET_TANK_03",
    tankId: "TANK_03",
    meterType: "inlet",
    dataSource: "simulated",
    isActive: true
  },
  {
    meterId: "INLET_TANK_04",
    tankId: "TANK_04",
    meterType: "inlet",
    dataSource: "simulated",
    isActive: true
  }
];

export function getAllInletMeters(): InletMeterInfo[] {
  return inletMeters;
}

export function getInletMeterById(
  meterId: string
): InletMeterInfo | undefined {
  return inletMeters.find(
    meter => meter.meterId === meterId
  );
}

export function getInletMeterByTankId(
  tankId: string
): InletMeterInfo | undefined {
  return inletMeters.find(
    meter => meter.tankId === tankId
  );
}
