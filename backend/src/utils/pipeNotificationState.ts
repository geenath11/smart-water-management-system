
import type {
  Notification,
  NotificationType
} from "../models/notification.model.js";

import type {
  PipeMonitoringRecord
} from "../models/meter.model.js";

import type {
  ActivePipeEvent,
  PipeNotificationState
} from "../models/pipeNotificationState.model.js";

import {
  getNotificationRule
} from "./pipeNotificationRules.js";

export type NotificationTransitionAction =
  | "created"
  | "resolved"
  | "unchanged";

export interface NotificationTransitionResult {
  nextState: PipeNotificationState | undefined;
  action: NotificationTransitionAction;
}

// Resolve a notification without overwriting an existing
// maintenance resolution timestamp.
function resolveNotification(
  notification: Notification,
  now: number
): Notification {
  if (notification.status === "resolved") {
    return notification;
  }

  return {
    ...notification,
    status: "resolved",
    resolvedAtMs: now
  };
}

// Keep the old activeEvent field synchronized as a
// backward-compatible reference to the newest active event.
function getLegacyActiveEvent(
  activeEvents: Partial<
    Record<NotificationType, ActivePipeEvent>
  >
): ActivePipeEvent | null {
  return Object.values(activeEvents)
    .filter(
      (event): event is ActivePipeEvent =>
        event !== undefined && event.isActive
    )
    .sort((a, b) => b.createdAtMs - a.createdAtMs)[0] ?? null;
}

// Migrate an existing single activeEvent into activeEvents.
function getActiveEvents(
  current: PipeNotificationState | null
): Partial<Record<NotificationType, ActivePipeEvent>> {
  const activeEvents: Partial<
    Record<NotificationType, ActivePipeEvent>
  > = {};

  for (const [type, event] of Object.entries(
    current?.activeEvents ?? {}
  )) {
    if (event?.isActive) {
      activeEvents[type as NotificationType] = event;
    }
  }

  const legacyEvent = current?.activeEvent;

  if (
    legacyEvent?.isActive &&
    !activeEvents[legacyEvent.type]
  ) {
    activeEvents[legacyEvent.type] = legacyEvent;
  }

  return activeEvents;
}

// Pure function: calculates the next notification state
// without performing Firebase operations.
export function transitionPipeNotificationState(
  current: PipeNotificationState | null,
  record: PipeMonitoringRecord,
  now: number,
  notificationId: string
): NotificationTransitionResult {
  const activeEvents = getActiveEvents(current);

  const notifications: Record<string, Notification> = {
    ...(current?.notifications ?? {})
  };

  const state: PipeNotificationState = {
    pipeId: record.pipeId,
    activeEvents,
    activeEvent: getLegacyActiveEvent(activeEvents),
    notifications
  };

  // Only a valid NORMAL monitoring result confirms recovery.
  // no_flow, unavailable and invalid must not resolve
  // an existing possible-loss event.
  if (record.status === "normal") {
    const activeTypes = Object.keys(activeEvents) as NotificationType[];

    if (activeTypes.length === 0) {
      return {
        nextState: undefined,
        action: "unchanged"
      };
    }

    for (const type of activeTypes) {
      const event = activeEvents[type];

      if (!event) {
        continue;
      }

      const previousNotification =
        notifications[event.notificationId];

      if (!previousNotification) {
        throw new Error(
          `Active notification ${event.notificationId} ` +
          `was not found for pipe ${record.pipeId}.`
        );
      }

      notifications[event.notificationId] =
        resolveNotification(previousNotification, now);

      delete activeEvents[type];
    }

    return {
      action: "resolved",
      nextState: {
        ...state,
        activeEvents,
        activeEvent: null,
        notifications
      }
    };
  }

  const rule = getNotificationRule(record);

  // No notification rule and no confirmed recovery.
  if (!rule) {
    return {
      nextState: undefined,
      action: "unchanged"
    };
  }

  // Do not create duplicates for an already active event
  // of the same type.
  if (activeEvents[rule.type]?.isActive) {
    return {
      nextState: undefined,
      action: "unchanged"
    };
  }

  const notification: Notification = {
    notificationId,

    type: rule.type,
    priority: rule.priority,

    title: rule.title,
    message: rule.message,

    pipeId: record.pipeId,
    inletMeterId: record.inletMeterId,
    outletMeterId: record.outletMeterId,

    monitoringStatus: record.status,

    unaccountedWaterLitres:
      record.unaccountedWaterLitres,

    unaccountedWaterPercentage:
      record.unaccountedWaterPercentage,

    status: "unread",

    createdAtMs: now,
    readAtMs: null,
    acknowledgedAtMs: null,
    resolvedAtMs: null
  };

  notifications[notificationId] = notification;

  const newEvent: ActivePipeEvent = {
    pipeId: record.pipeId,
    notificationId,
    type: rule.type,
    isActive: true,
    createdAtMs: now,
    resolvedAtMs: null
  };

  activeEvents[rule.type] = newEvent;

  return {
    action: "created",
    nextState: {
      ...state,
      activeEvents,
      activeEvent: getLegacyActiveEvent(activeEvents),
      notifications
    }
  };
}
