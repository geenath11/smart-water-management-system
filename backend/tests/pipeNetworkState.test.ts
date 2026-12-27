
import {
  beforeEach,
  describe,
  expect,
  it
} from "vitest";

import {
  getAllValveStates,
  getAllBuildingSupplyStatuses,
  getBuildingSupplyStatus,
  setValveState
} from "../src/services/pipeNetworkState.service.js";

describe("Pipe Network State Service", () => {
  // Reset all valves to open before every test.
  beforeEach(() => {
    for (const valve of getAllValveStates()) {
      setValveState(valve.valveId, "open");
    }
  });

  it("should supply all 10 TANK_01 buildings when all valves are open", () => {
    const buildings = getAllBuildingSupplyStatuses()
      .filter(building => building.tankId === "TANK_01");

    expect(buildings).toHaveLength(10);
    expect(buildings.every(building => building.hasSupply)).toBe(true);
  });

  it("should isolate all TANK_01 buildings when the main valve is closed", () => {
    setValveState("VALVE_T01_MAIN", "closed");

    const buildings = getAllBuildingSupplyStatuses()
      .filter(building => building.tankId === "TANK_01");

    expect(
      buildings.filter(building => building.hasSupply)
    ).toHaveLength(0);

    expect(
      buildings.filter(building => !building.hasSupply)
    ).toHaveLength(10);
  });

  it("should isolate only Branch B buildings", () => {
    setValveState("VALVE_T01_BRANCH_B", "closed");

    const isolatedBuildings = getAllBuildingSupplyStatuses()
      .filter(
        building =>
          building.tankId === "TANK_01" &&
          !building.hasSupply
      )
      .map(building => building.buildingId)
      .sort();

    expect(isolatedBuildings).toEqual([
      "ELB1",
      "ESA1",
      "FOE1"
    ]);
  });

  it("should isolate only Branch C buildings", () => {
    setValveState("VALVE_T01_BRANCH_C", "closed");

    const isolatedBuildings = getAllBuildingSupplyStatuses()
      .filter(
        building =>
          building.tankId === "TANK_01" &&
          !building.hasSupply
      )
      .map(building => building.buildingId)
      .sort();

    expect(isolatedBuildings).toEqual([
      "CAD1",
      "LAB1",
      "LHC1"
    ]);
  });

  it("should isolate only Branch D buildings", () => {
    setValveState("VALVE_T01_BRANCH_D", "closed");

    const isolatedBuildings = getAllBuildingSupplyStatuses()
      .filter(
        building =>
          building.tankId === "TANK_01" &&
          !building.hasSupply
      )
      .map(building => building.buildingId)
      .sort();

    expect(isolatedBuildings).toEqual([
      "COC1",
      "EXH1",
      "REC1",
      "WSB1"
    ]);
  });

  it("should isolate only FOE1 when its individual valve is closed", () => {
    setValveState("VALVE_FOE1", "closed");

    expect(
      getBuildingSupplyStatus("FOE1").hasSupply
    ).toBe(false);

    expect(
      getBuildingSupplyStatus("ELB1").hasSupply
    ).toBe(true);
  });

  it("should restore supply when a closed branch valve is reopened", () => {
    setValveState("VALVE_T01_BRANCH_B", "closed");

    expect(
      getBuildingSupplyStatus("FOE1").hasSupply
    ).toBe(false);

    setValveState("VALVE_T01_BRANCH_B", "open");

    expect(
      getBuildingSupplyStatus("FOE1").hasSupply
    ).toBe(true);
  });

  it("should keep other tank networks supplied when TANK_01 main valve is closed", () => {
    setValveState("VALVE_T01_MAIN", "closed");

    const buildings = getAllBuildingSupplyStatuses();

    const otherTankBuildings = buildings.filter(
      building => building.tankId !== "TANK_01"
    );

    expect(otherTankBuildings).toHaveLength(30);

    expect(
      otherTankBuildings.every(building => building.hasSupply)
    ).toBe(true);
  });

  it("should reject an unknown valve ID", () => {
    expect(() => {
      setValveState("UNKNOWN_VALVE", "closed");
    }).toThrow("Unknown valve: UNKNOWN_VALVE");
  });
});
