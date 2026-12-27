
import { Router } from "express";

import {
  getAllNotifications,
  getSingleNotification,
  markNotificationAsRead,
  acknowledgeNotification,
  resolveNotification
} from "../controllers/notification.controller.js";

const router = Router();

// Retrieve notifications.
router.get("/", getAllNotifications);

// Retrieve one notification.
router.get("/:id", getSingleNotification);

// Notification lifecycle actions.
router.patch("/:id/read", markNotificationAsRead);

router.patch("/:id/acknowledge", acknowledgeNotification);

router.patch("/:id/resolve", resolveNotification);

export default router;
