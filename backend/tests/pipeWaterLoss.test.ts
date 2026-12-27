import { describe, it, expect } from "vitest";

import {
  calculatePipeWaterLoss
} from "../src/utils/pipeWaterLoss.js";

describe("calculatePipeWaterLoss", () => {

  it("should identify normal flow when volumes match", () => {
    const result = calculatePipeWaterLoss({
      inletVolumeLitres: 500,
      outletVolumeLitres: 500
    });

    expect(result.unaccountedWaterLitres).toBe(0);
    expect(result.status).toBe("normal");
  });

  it("should identify possible water loss", () => {
    const result = calculatePipeWaterLoss({
      inletVolumeLitres: 500,
      outletVolumeLitres: 475
    });

    expect(result.unaccountedWaterLitres).toBe(25);
    expect(result.unaccountedWaterPercentage).toBe(5);
    expect(result.status).toBe("possible_loss");
  });

  it("should not trigger when percentage is below threshold", () => {
    const result = calculatePipeWaterLoss({
      inletVolumeLitres: 500,
      outletVolumeLitres: 490
    });

    expect(result.status).toBe("normal");
  });

  it("should not trigger when volume difference is below threshold", () => {
    const result = calculatePipeWaterLoss({
      inletVolumeLitres: 10,
      outletVolumeLitres: 9.5
    });

    expect(result.status).toBe("normal");
  });

  it("should identify no flow", () => {
    const result = calculatePipeWaterLoss({
      inletVolumeLitres: 0,
      outletVolumeLitres: 0
    });

    expect(result.status).toBe("no_flow");
  });

  it("should reject outlet volume exceeding inlet volume", () => {
    const result = calculatePipeWaterLoss({
      inletVolumeLitres: 500,
      outletVolumeLitres: 510
    });

    expect(result.status).toBe("invalid");
  });

  it("should reject negative volumes", () => {
    expect(() =>
      calculatePipeWaterLoss({
        inletVolumeLitres: -10,
        outletVolumeLitres: 5
      })
    ).toThrow();
  });

  it("should reject non-finite values", () => {
    expect(() =>
      calculatePipeWaterLoss({
        inletVolumeLitres: Infinity,
        outletVolumeLitres: 100
      })
    ).toThrow();
  });

});