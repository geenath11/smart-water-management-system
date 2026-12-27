
import { describe, expect, it } from "vitest";

import type {
  PipeMonitoringRecord
} from "../src/models/meter.model.js";

import type {
  Notification
} from "../src/models/notification.model.js";

import {
  transitionPipeNotificationState
} from "../src/utils/pipeNotificationState.js";

function createRecord(
  status: PipeMonitoringRecord["status"]
): PipeMonitoringRecord {
  const hasPossibleLoss = status === "possible_loss";

  return {
    pipeId: "PIPE_T01_MAIN_A",
    inletMeterId: "PM_T01_MAIN_START",
    outletMeterId: "PM_T01_MAIN_END",

    inletVolumeLitres: 10,
    outletVolumeLitres: hasPossibleLoss ? 8 : 10,

    unaccountedWaterLitres: hasPossibleLoss ? 2 : 0,
    unaccountedWaterPercentage: hasPossibleLoss ? 20 : 0,

    status,

    intervalStartMs: 1000,
    intervalEndMs: 6000,

    dataSource: "simulated",
    recordedAtMs: 6000
  };
}

function createNotification(
  type: Notification["type"],
  notificationId: string
): Notification {
  return {
    notificationId,
    type,
    priority: "high",

    title: "Test notification",
    message: "Test notification message",

    pipeId: "PIPE_T01_MAIN_A",
    inletMeterId: "PM_T01_MAIN_START",
    outletMeterId: "PM_T01_MAIN_END",

    monitoringStatus: type,

    unaccountedWaterLitres: 2,
    unaccountedWaterPercentage: 20,

    status: "unread",

    createdAtMs: 1000,
    readAtMs: null,
    acknowledgedAtMs: null,
    resolvedAtMs: null
  };
}

describe("Pipe notification lifecycle", () => {
  it("creates a notification for the first possible-loss reading", () => {
    const result = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    expect(result.action).toBe("created");

    expect(
      result.nextState?.activeEvents?.possible_loss?.isActive
    ).toBe(true);

    expect(
      result.nextState?.notifications["notification-1"]?.type
    ).toBe("possible_loss");
  });

  it("does not create duplicate notifications for repeated possible loss", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    const second = transitionPipeNotificationState(
      first.nextState!,
      createRecord("possible_loss"),
      2000,
      "notification-2"
    );

    expect(second.action).toBe("unchanged");
    expect(second.nextState).toBeUndefined();
  });

  it("preserves possible loss when monitoring becomes unavailable", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    const second = transitionPipeNotificationState(
      first.nextState!,
      createRecord("unavailable"),
      2000,
      "notification-2"
    );

    expect(second.action).toBe("created");

    expect(
      second.nextState?.activeEvents?.possible_loss?.isActive
    ).toBe(true);

    expect(
      second.nextState?.activeEvents?.unavailable?.isActive
    ).toBe(true);

    expect(
      Object.keys(second.nextState?.notifications ?? {})
    ).toHaveLength(2);
  });

  it("preserves possible loss when meter readings become invalid", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    const second = transitionPipeNotificationState(
      first.nextState!,
      createRecord("invalid"),
      2000,
      "notification-2"
    );

    expect(second.action).toBe("created");

    expect(
      second.nextState?.activeEvents?.possible_loss?.isActive
    ).toBe(true);

    expect(
      second.nextState?.activeEvents?.invalid?.isActive
    ).toBe(true);
  });

  it("does not resolve possible loss when there is no flow", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    const second = transitionPipeNotificationState(
      first.nextState!,
      createRecord("no_flow"),
      2000,
      "notification-2"
    );

    expect(second.action).toBe("unchanged");
    expect(second.nextState).toBeUndefined();
  });

  it("resolves all active events when monitoring returns to normal", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    const second = transitionPipeNotificationState(
      first.nextState!,
      createRecord("unavailable"),
      2000,
      "notification-2"
    );

    const third = transitionPipeNotificationState(
      second.nextState!,
      createRecord("normal"),
      3000,
      "notification-3"
    );

    expect(third.action).toBe("resolved");

    expect(third.nextState?.activeEvent).toBeNull();

    expect(
      Object.keys(third.nextState?.activeEvents ?? {})
    ).toHaveLength(0);

    expect(
      third.nextState?.notifications["notification-1"]?.status
    ).toBe("resolved");

    expect(
      third.nextState?.notifications["notification-2"]?.status
    ).toBe("resolved");
  });

  it("preserves acknowledgement when the same abnormal event repeats", () => {
    const first = transitionPipeNotificationState(
      null,
      createRecord("possible_loss"),
      1000,
      "notification-1"
    );

    const acknowledgedState = {
      ...first.nextState!,
      notifications: {
        ...first.nextState!.notifications,
        "notification-1": {
          ...first.nextState!.notifications["notification-1"],
          status: "acknowledged" as const,
          readAtMs: 1500,
          acknowledgedAtMs: 1500
        }
      }
    };

    const second = transitionPipeNotificationState(
      acknowledgedState,
      createRecord("possible_loss"),
      2000,
      "notification-2"
    );

    expect(second.action).toBe("unchanged");
    expect(second.nextState).toBeUndefined();

    expect(
      acknowledgedState.notifications["notification-1"].status
    ).toBe("acknowledged");
  });

  it("migrates a legacy activeEvent when another event is created", () => {
    const legacyNotification = createNotification(
      "possible_loss",
      "legacy-notification-1"
    );

    const legacyState = {
      pipeId: "PIPE_T01_MAIN_A",
      activeEvent: {
        pipeId: "PIPE_T01_MAIN_A",
        notificationId: "legacy-notification-1",
        type: "possible_loss" as const,
        isActive: true,
        createdAtMs: 1000,
        resolvedAtMs: null
      },
      notifications: {
        "legacy-notification-1": legacyNotification
      }
    };

    const result = transitionPipeNotificationState(
      legacyState,
      createRecord("unavailable"),
      2000,
      "notification-2"
    );

    expect(result.action).toBe("created");

    expect(
      result.nextState?.activeEvents?.possible_loss?.notificationId
    ).toBe("legacy-notification-1");

    expect(
      result.nextState?.activeEvents?.unavailable?.notificationId
    ).toBe("notification-2");
  });
});
