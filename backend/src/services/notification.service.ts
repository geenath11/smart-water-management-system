
import { randomUUID } from "node:crypto";

import type {
  PipeMonitoringRecord
} from "../models/meter.model.js";

import type {
  PipeNotificationState
} from "../models/pipeNotificationState.model.js";

import {
  transactPipeNotificationState
} from "./notificationData.service.js";

import {
  transitionPipeNotificationState
} from "../utils/pipeNotificationState.js";

// Process one pipe monitoring result and manage its notification lifecycle.
export async function processPipeNotification(
  record: PipeMonitoringRecord
): Promise<void> {
  // Generate candidates outside the transaction callback.
  // Firebase may execute that callback multiple times.
  const now = Date.now();
  const candidateNotificationId = randomUUID();

  const transaction = await transactPipeNotificationState(
    record.pipeId,
    current => {
      const result = transitionPipeNotificationState(
        current,
        record,
        now,
        candidateNotificationId
      );

      return result.nextState;
    }
  );

  if (!transaction.committed) {
    return;
  }

  const committedState =
    transaction.snapshot.val() as PipeNotificationState | null;

  if (!committedState) {
    return;
  }

  const createdNotification =
    committedState.notifications?.[candidateNotificationId];

  if (createdNotification) {
    console.log(
      `[Notifications] Created ${createdNotification.priority} notification ` +
      `for ${record.pipeId}: ${createdNotification.type}`
    );

    return;
  }

  if (record.status === "normal") {
    console.log(
      `[Notifications] Monitoring recovery processed for ${record.pipeId}.`
    );

    return;
  }

  console.log(
    `[Notifications] Existing event preserved for ${record.pipeId}: ` +
    `${record.status}`
  );
}
