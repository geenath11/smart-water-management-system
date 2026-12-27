
import type { Request, Response } from "express";

import {
  getNotifications,
  getNotificationById,
  transitionNotificationStatus
} from "../services/notificationData.service.js";

// GET /api/notifications
export async function getAllNotifications(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const rawLimit = req.query.limit;
    const limit = rawLimit === undefined ? 50 : Number(rawLimit);

    if (
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 500
    ) {
      res.status(400).json({
        success: false,
        message: "Limit must be an integer between 1 and 500."
      });
      return;
    }

    const notifications = await getNotifications(limit);

    res.status(200).json({
      success: true,
      count: notifications.length,
      data: notifications
    });
  } catch (error) {
    console.error("Notification retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve notifications."
    });
  }
}

// GET /api/notifications/:id
export async function getSingleNotification(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const notificationId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

    const notification = await getNotificationById(notificationId);

    if (!notification) {
      res.status(404).json({
        success: false,
        message: "Notification not found."
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: notification
    });
  } catch (error) {
    console.error("Single notification retrieval error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve notification."
    });
  }
}

// Shared handler for notification status actions.
async function handleNotificationAction(
  req: Request,
  res: Response,
  action: "read" | "acknowledge" | "resolve"
): Promise<void> {
  try {
   const notificationId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

    const result = await transitionNotificationStatus(
      notificationId,
      action
    );

    if (!result.success) {
      if (result.reason === "not_found") {
        res.status(404).json({
          success: false,
          message: "Notification not found."
        });
        return;
      }

      res.status(409).json({
        success: false,
        message: `Notification cannot be ${action} in its current state.`
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Notification ${action} successfully.`,
      data: result.notification
    });
  } catch (error) {
    console.error(`Notification ${action} error:`, error);

    res.status(500).json({
      success: false,
      message: `Failed to ${action} notification.`
    });
  }
}

// PATCH /api/notifications/:id/read
export async function markNotificationAsRead(
  req: Request,
  res: Response
): Promise<void> {
  await handleNotificationAction(req, res, "read");
}

// PATCH /api/notifications/:id/acknowledge
export async function acknowledgeNotification(
  req: Request,
  res: Response
): Promise<void> {
  await handleNotificationAction(req, res, "acknowledge");
}

// PATCH /api/notifications/:id/resolve
export async function resolveNotification(
  req: Request,
  res: Response
): Promise<void> {
  await handleNotificationAction(req, res, "resolve");
}
