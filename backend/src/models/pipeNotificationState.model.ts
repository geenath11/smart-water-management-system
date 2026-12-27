
import type {
  Notification,
  NotificationType
} from "./notification.model.js";

export interface ActivePipeEvent {
  pipeId: string;
  notificationId: string;
  type: NotificationType;
  isActive: boolean;
  createdAtMs: number;
  resolvedAtMs: number | null;
}

export interface PipeNotificationState {
  pipeId: string;

  // New structure: multiple active event types per pipe.
  activeEvents?: Partial<
    Record<NotificationType, ActivePipeEvent>
  >;

  // Legacy field: retained for backward compatibility
  // with existing Firebase records.
  activeEvent: ActivePipeEvent | null;

  // All historical and current notifications.
  notifications: Record<string, Notification>;
}
