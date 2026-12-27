
import {
  describe,
  expect,
  it
} from "vitest";

import type {
  PipeMonitoringRecord
} from "../src/models/meter.model.js";

import type {
  PipeNotificationState
} from "../src/models/pipeNotificationState.model.js";

import {
  transitionPipeNotificationState
} from "../src/utils/pipeNotificationState.js";

function createRecord(
  status: PipeMonitoringRecord["status"],
  pipeId = "PIPE_T01_MAIN_A"
): PipeMonitoringRecord {
  const hasPossibleLoss = status === "possible_loss";

  return {
    pipeId,
    inletMeterId: "A01",
    outletMeterId: "A02",

    inletVolumeLitres: 500,
    outletVolumeLitres: hasPossibleLoss ? 475 : 500,

    unaccountedWaterLitres: hasPossibleLoss ? 25 : 0,
    unaccountedWaterPercentage: hasPossibleLoss ? 5 : 0,

    status,

    intervalStartMs: 1000,
    intervalEndMs: 6000,

    dataSource: "simulated",
    recordedAtMs: 6000
  };
}

function createEmptyState(
  pipeId = "PIPE_T01_MAIN_A"
): PipeNotificationState {
  return {
    pipeId,
    activeEvent: null,
    notifications: {}
  };
}

describe("Pipe Notification Lifecycle", () => {
  it("creates a notification for a new abnormal event", () => {
    const result = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      10000,
      "notification-001"
    );

    expect(result.action).toBe("created");

    expect(
      result.nextState?.activeEvents?.possible_loss?.isActive
    ).toBe(true);

    expect(
      result.nextState?.notifications["notification-001"].status
    ).toBe("unread");
  });

  it("does not create duplicate notifications for repeated status", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      10000,
      "notification-001"
    );

    const second = transitionPipeNotificationState(
      first.nextState ?? null,
      createRecord("possible_loss"),
      15000,
      "notification-002"
    );

    expect(second.action).toBe("unchanged");
    expect(second.nextState).toBeUndefined();

    expect(
      Object.keys(first.nextState!.notifications)
    ).toHaveLength(1);
  });

  it("preserves the previous event when a different abnormal status occurs", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      10000,
      "notification-001"
    );

    const second = transitionPipeNotificationState(
      first.nextState ?? null,
      createRecord("unavailable"),
      15000,
      "notification-002"
    );

    expect(second.action).toBe("created");

    expect(
      second.nextState?.notifications["notification-001"].status
    ).toBe("unread");

    expect(
      second.nextState?.notifications["notification-002"].type
    ).toBe("unavailable");

    expect(
      second.nextState?.activeEvents?.possible_loss?.isActive
    ).toBe(true);

    expect(
      second.nextState?.activeEvents?.unavailable?.isActive
    ).toBe(true);
  });

  it("resolves all active notifications when monitoring returns to normal", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      10000,
      "notification-001"
    );

    const second = transitionPipeNotificationState(
      first.nextState ?? null,
      createRecord("unavailable"),
      15000,
      "notification-002"
    );

    const recovery = transitionPipeNotificationState(
      second.nextState ?? null,
      createRecord("normal"),
      20000,
      "notification-003"
    );

    expect(recovery.action).toBe("resolved");

    expect(
      recovery.nextState?.notifications["notification-001"].status
    ).toBe("resolved");

    expect(
      recovery.nextState?.notifications["notification-001"].resolvedAtMs
    ).toBe(20000);

    expect(
      recovery.nextState?.notifications["notification-002"].status
    ).toBe("resolved");

    expect(
      recovery.nextState?.notifications["notification-002"].resolvedAtMs
    ).toBe(20000);

    expect(recovery.nextState?.activeEvent).toBeNull();

    expect(
      Object.keys(recovery.nextState?.activeEvents ?? {})
    ).toHaveLength(0);
  });

  it("does not change state when normal monitoring has no active event", () => {
    const result = transitionPipeNotificationState(
      createEmptyState(),
      createRecord("normal"),
      20000,
      "notification-001"
    );

    expect(result.action).toBe("unchanged");
    expect(result.nextState).toBeUndefined();
  });

  it("keeps notification states independent between pipes", () => {
    const pipeA = transitionPipeNotificationState(
      null,
      createRecord("possible_loss", "PIPE_A"),
      10000,
      "notification-A"
    );

    const pipeB = transitionPipeNotificationState(
      null,
      createRecord("unavailable", "PIPE_B"),
      10000,
      "notification-B"
    );

    expect(pipeA.nextState?.pipeId).toBe("PIPE_A");
    expect(pipeB.nextState?.pipeId).toBe("PIPE_B");

    expect(
      pipeA.nextState?.notifications["notification-B"]
    ).toBeUndefined();

    expect(
      pipeB.nextState?.notifications["notification-A"]
    ).toBeUndefined();
  });

  it("does not modify the original state when resolving an event", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      10000,
      "notification-001"
    );

    const originalState = first.nextState!;

    transitionPipeNotificationState(
      originalState,
      createRecord("normal"),
      20000,
      "notification-002"
    );

    expect(
      originalState.notifications["notification-001"].status
    ).toBe("unread");

    expect(
      originalState.activeEvents?.possible_loss?.isActive
    ).toBe(true);
  });
});
