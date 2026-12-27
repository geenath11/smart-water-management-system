
import { realtimeDatabase } from "../config/firebase.js";

import type {
    Notification
} from "../models/notification.model.js";

import type {
    PipeNotificationState
} from "../models/pipeNotificationState.model.js";

const legacyNotificationsRef = realtimeDatabase.ref(
    "water_management/notifications"
);

const pipeNotificationStatesRef = realtimeDatabase.ref(
    "water_management/pipe_notification_states"
);

export type PipeNotificationStateUpdater = (
    current: PipeNotificationState | null
) => PipeNotificationState | null | undefined;

export type NotificationAction =
    | "read"
    | "acknowledge"
    | "resolve";

export type NotificationUpdateResult =
    | {
        success: true;
        notification: Notification;
    }
    | {
        success: false;
        reason: "not_found" | "invalid_transition";
    };

// Generate a Firebase-safe key from a pipe ID.
export function getPipeNotificationStateKey(
    pipeId: string
): string {
    return Buffer.from(pipeId, "utf8").toString("base64url");
}

// Execute a transaction for one pipe's notification state.
export async function transactPipeNotificationState(
    pipeId: string,
    updater: PipeNotificationStateUpdater
) {
    const stateRef = pipeNotificationStatesRef.child(
        getPipeNotificationStateKey(pipeId)
    );

    return stateRef.transaction(current => {
        const nextState = updater(
            current as PipeNotificationState | null
        );

        // If the initial local value is null and the updater
        // has nothing to change, return null rather than undefined.
        // This allows Firebase to check the server value and retry
        // if the actual server state already exists.
        if (current === null && nextState === undefined) {
            return null;
        }

        return nextState;
    });
}
// Retrieve a notification by ID from the new storage first,
// then fall back to the legacy notification collection.
export async function getNotificationById(
    notificationId: string
): Promise<Notification | null> {
    const pipeStatesSnapshot =
        await pipeNotificationStatesRef.get();

    if (pipeStatesSnapshot.exists()) {
        const pipeStates = Object.values(
            pipeStatesSnapshot.val()
        ) as PipeNotificationState[];

        for (const pipeState of pipeStates) {
            const notification =
                pipeState.notifications?.[notificationId];

            if (notification) {
                return notification;
            }
        }
    }

    const legacySnapshot = await legacyNotificationsRef
        .child(notificationId)
        .get();

    if (!legacySnapshot.exists()) {
        return null;
    }

    return legacySnapshot.val() as Notification;
}

// Retrieve recent notifications from both storage locations.
export async function getNotifications(
    limit = 50
): Promise<Notification[]> {
    const [
        legacySnapshot,
        pipeStatesSnapshot
    ] = await Promise.all([
        legacyNotificationsRef.get(),
        pipeNotificationStatesRef.get()
    ]);

    const notifications = new Map<string, Notification>();

    if (legacySnapshot.exists()) {
        const legacyNotifications = Object.values(
            legacySnapshot.val()
        ) as Notification[];

        for (const notification of legacyNotifications) {
            notifications.set(
                notification.notificationId,
                notification
            );
        }
    }

    if (pipeStatesSnapshot.exists()) {
        const pipeStates = Object.values(
            pipeStatesSnapshot.val()
        ) as PipeNotificationState[];

        for (const pipeState of pipeStates) {
            for (const notification of Object.values(
                pipeState.notifications ?? {}
            )) {
                notifications.set(
                    notification.notificationId,
                    notification
                );
            }
        }
    }

    return Array.from(notifications.values())
        .sort((a, b) => b.createdAtMs - a.createdAtMs)
        .slice(0, Math.max(0, limit));
}

// Update a notification in its authoritative per-pipe state.
// Use the actual Firebase child key.
export async function updateNotification(
    notificationId: string,
    updates: Partial<Notification>
): Promise<void> {
    const pipeStatesSnapshot =
        await pipeNotificationStatesRef.get();

    if (pipeStatesSnapshot.exists()) {
        const pipeStates = pipeStatesSnapshot.val() as Record<
            string,
            PipeNotificationState
        >;

        for (const [stateKey, pipeState] of Object.entries(pipeStates)) {
            if (!pipeState.notifications?.[notificationId]) {
                continue;
            }

            const stateRef = pipeNotificationStatesRef.child(stateKey);

            await stateRef.transaction(current => {
                const state = current as PipeNotificationState | null;

                if (!state?.notifications?.[notificationId]) {
                    return;
                }

                return {
                    ...state,
                    notifications: {
                        ...state.notifications,
                        [notificationId]: {
                            ...state.notifications[notificationId],
                            ...updates
                        }
                    }
                };
            });

            return;
        }
    }

    await legacyNotificationsRef
        .child(notificationId)
        .update(updates);
}

// Apply a controlled notification status transition.
function applyNotificationAction(
    notification: Notification,
    action: NotificationAction,
    now: number
): Notification | null {
    switch (action) {
        case "read":
            if (notification.status === "read") {
                return notification;
            }

            if (notification.status !== "unread") {
                return null;
            }

            return {
                ...notification,
                status: "read",
                readAtMs: now
            };

        case "acknowledge":
            if (notification.status === "acknowledged") {
                return notification;
            }

            if (
                notification.status !== "unread" &&
                notification.status !== "read"
            ) {
                return null;
            }

            return {
                ...notification,
                status: "acknowledged",
                readAtMs: notification.readAtMs ?? now,
                acknowledgedAtMs: now
            };

        case "resolve":
            if (notification.status === "resolved") {
                return notification;
            }

            return {
                ...notification,
                status: "resolved",
                resolvedAtMs: now
            };
    }
}

// Update notification status without changing the
// physical pipe monitoring event lifecycle.
export async function transitionNotificationStatus(
    notificationId: string,
    action: NotificationAction
): Promise<NotificationUpdateResult> {
    const now = Date.now();

    const pipeStatesSnapshot =
        await pipeNotificationStatesRef.get();

    if (pipeStatesSnapshot.exists()) {
        const pipeStates = pipeStatesSnapshot.val() as Record<
            string,
            PipeNotificationState
        >;

        for (const [stateKey, pipeState] of Object.entries(pipeStates)) {
            if (!pipeState.notifications?.[notificationId]) {
                continue;
            }

            const stateRef = pipeNotificationStatesRef.child(stateKey);

            const transaction = await stateRef.transaction(current => {

                // Allow Firebase to retry using the server's
                // current value if the initial local value is null.
                if (current === null) {
                    return null;
                }

                const state = current as PipeNotificationState;

                if (!state.notifications?.[notificationId]) {
                    return;
                }

                const existing = state.notifications[notificationId];

                const updated = applyNotificationAction(
                    existing,
                    action,
                    now
                );

                if (!updated) {
                    return;
                }

                return {
                    ...state,

                    // Maintenance notification actions must not
                    // close or modify the monitoring event.
                    activeEvent: state.activeEvent,

                    notifications: {
                        ...state.notifications,
                        [notificationId]: updated
                    }
                };
            });

            const finalState =
                transaction.snapshot.val() as PipeNotificationState | null;

            const finalNotification =
                finalState?.notifications?.[notificationId];

            if (!finalNotification) {
                return {
                    success: false,
                    reason: "not_found"
                };
            }

            if (!transaction.committed) {
                const alreadyAtTarget =
                    (action === "read" &&
                        finalNotification.status === "read") ||
                    (action === "acknowledge" &&
                        finalNotification.status === "acknowledged") ||
                    (action === "resolve" &&
                        finalNotification.status === "resolved");

                if (!alreadyAtTarget) {
                    return {
                        success: false,
                        reason: "invalid_transition"
                    };
                }
            }

            return {
                success: true,
                notification: finalNotification
            };
        }
    }

    // Legacy notification fallback.
    const legacyRef = legacyNotificationsRef.child(notificationId);

    const legacyTransaction = await legacyRef.transaction(current => {
        if (!current) {
            return;
        }

        return applyNotificationAction(
            current as Notification,
            action,
            now
        );
    });

    const legacyNotification =
        legacyTransaction.snapshot.val() as Notification | null;

    if (!legacyNotification) {
        return {
            success: false,
            reason: "not_found"
        };
    }

    if (!legacyTransaction.committed) {
        const alreadyAtTarget =
            (action === "read" &&
                legacyNotification.status === "read") ||
            (action === "acknowledge" &&
                legacyNotification.status === "acknowledged") ||
            (action === "resolve" &&
                legacyNotification.status === "resolved");

        if (!alreadyAtTarget) {
            return {
                success: false,
                reason: "invalid_transition"
            };
        }
    }

    return {
        success: true,
        notification: legacyNotification
    };
}
