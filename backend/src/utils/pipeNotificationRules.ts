import type {
  NotificationPriority,
  NotificationType
} from "../models/notification.model.js";

import type {
  PipeMonitoringRecord
} from "../models/meter.model.js";

export interface NotificationRule {
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
}

export function getNotificationRule(
  record: PipeMonitoringRecord
): NotificationRule | null {
  switch (record.status) {
    case "possible_loss":
      return {
        type: "possible_loss",
        priority: "high",
        title: "Possible Water Loss Detected",
        message:
          `Pipe ${record.pipeId} has ${record.unaccountedWaterLitres} L ` +
          `of unaccounted water (${record.unaccountedWaterPercentage}%).`
      };

    case "unavailable":
      return {
        type: "unavailable",
        priority: "medium",
        title: "Pipe Monitoring Unavailable",
        message:
          `Monitoring data for pipe ${record.pipeId} is unavailable. ` +
          "Check the connected pipe meters and their readings."
      };

    case "invalid":
      return {
        type: "invalid",
        priority: "medium",
        title: "Invalid Pipe Meter Readings",
        message:
          `Pipe ${record.pipeId} has inconsistent or invalid meter readings. ` +
          "Inspect the connected meters and their data."
      };

    default:
      return null;
  }
}