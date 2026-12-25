import express from "express";
import { authenticate, authorize } from "../../../middleware/authMiddleware.js";
import {
  getAdminDeliveriesHandler,
  getMyNotificationsHandler,
  patchMarkNotificationReadHandler,
  postAdminTestEmailHandler,
  postMarkAllNotificationsReadHandler,
  postRetryAdminDeliveryHandler,
} from "./notifications.controller.js";

export const userNotificationRouter = express.Router();
userNotificationRouter.use(
  authenticate,
  authorize("USER", "WORKING_TEAM", "ADMIN")
);
userNotificationRouter.get("/me", getMyNotificationsHandler);
userNotificationRouter.post("/read-all", postMarkAllNotificationsReadHandler);
userNotificationRouter.patch(
  "/:notificationId/read",
  patchMarkNotificationReadHandler
);

export const adminNotificationRouter = express.Router();
adminNotificationRouter.use(authenticate, authorize("ADMIN"));
adminNotificationRouter.get("/deliveries", getAdminDeliveriesHandler);
adminNotificationRouter.post(
  "/deliveries/:deliveryId/retry",
  postRetryAdminDeliveryHandler
);
adminNotificationRouter.post("/test-email", postAdminTestEmailHandler);
