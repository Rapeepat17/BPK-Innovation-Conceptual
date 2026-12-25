import type { Request, Response, NextFunction } from "express";
import type {
  DeliveryStatus,
  TemplateVariant,
} from "../../../generated/prisma/index.js";
import {
  getAdminNotificationOverviewAndDeliveries,
  listMyNotifications,
  markAllMyNotificationsAsRead,
  markNotificationAsRead,
  retryAdminNotificationDelivery,
  sendAdminTestOutlookEmail,
} from "./notifications.service.js";

const VALID_DELIVERY_STATUSES = new Set<DeliveryStatus>([
  "PENDING",
  "SENT",
  "FAILED",
  "SKIPPED",
]);

const VALID_TEMPLATE_VARIANTS = new Set<TemplateVariant>([
  "NEW_ASSIGNMENT",
  "ACTION_REQUIRED",
  "STATUS_UPDATE",
  "RESULT_ANNOUNCEMENT",
]);

export async function getMyNotificationsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const limit = req.query.limit ? Number(req.query.limit) : 30;
    const data = await listMyNotifications(userId, limit);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function patchMarkNotificationReadHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const notificationId = String(req.params.notificationId || "");
    const data = await markNotificationAsRead(notificationId, userId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postMarkAllNotificationsReadHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user!.userId;
    const data = await markAllMyNotificationsAsRead(userId);
    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAdminDeliveriesHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawStatus = String(req.query.status || "").toUpperCase();
    const status = VALID_DELIVERY_STATUSES.has(rawStatus as DeliveryStatus)
      ? (rawStatus as DeliveryStatus)
      : undefined;

    const data = await getAdminNotificationOverviewAndDeliveries({
      status,
      eventType: req.query.eventType ? String(req.query.eventType) : undefined,
      search: req.query.search ? String(req.query.search) : undefined,
      page: req.query.page ? Number(req.query.page) : 1,
      limit: req.query.limit ? Number(req.query.limit) : 20,
    });

    res.status(200).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postRetryAdminDeliveryHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deliveryId = String(req.params.deliveryId || "");
    const data = await retryAdminNotificationDelivery(deliveryId);
    res.status(200).json({
      success: true,
      message:
        data.status === "SENT"
          ? "ส่งอีเมลซ้ำสำเร็จ"
          : "ลองส่งอีเมลซ้ำแล้ว แต่ยังไม่สำเร็จ กรุณาตรวจสอบข้อความข้อผิดพลาด",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function postAdminTestEmailHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const toEmail = String(req.body?.toEmail || "");
    const rawVariant = String(req.body?.templateVariant || "").toUpperCase();
    const templateVariant = VALID_TEMPLATE_VARIANTS.has(
      rawVariant as TemplateVariant
    )
      ? (rawVariant as TemplateVariant)
      : undefined;

    const data = await sendAdminTestOutlookEmail({
      toEmail,
      templateVariant,
      actorUserId: req.user!.userId,
      actorName: req.user?.fullName || "ผู้ดูแลระบบ (Admin)",
    });

    res.status(200).json({
      success: true,
      message: `ส่งอีเมลทดสอบไปยัง ${data.toEmail} เรียบร้อยแล้ว`,
      data,
    });
  } catch (error) {
    next(error);
  }
}
