
export type NotificationType =
  | "possible_loss"
  | "unavailable"
  | "invalid"
  | "no_flow"
  | "recovery";

export type NotificationPriority =
  | "high"
  | "medium"
  | "low";

export type NotificationStatus =
  | "unread"
  | "read"
  | "acknowledged"
  | "resolved";

export interface Notification {
  notificationId: string;

  type: NotificationType;
  priority: NotificationPriority;

  title: string;
  message: string;

  pipeId: string;
  inletMeterId: string;
  outletMeterId: string;

  monitoringStatus: string;

  unaccountedWaterLitres: number | null;
  unaccountedWaterPercentage: number | null;

  status: NotificationStatus;

  createdAtMs: number;
  readAtMs: number | null;
  acknowledgedAtMs: number | null;
  resolvedAtMs: number | null;
}
