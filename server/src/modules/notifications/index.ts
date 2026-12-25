import prisma from "../../config/prisma.js";
import {
  adminNotificationRouter,
  userNotificationRouter,
} from "./api/notifications.routes.js";
import {
  dispatchDeliveries,
  dispatchDeliveriesInBackground,
} from "./delivery/notification.dispatcher.js";
import { persistNotificationsInTx } from "./delivery/notification.repository.js";
import {
  processDueNotificationRetries,
  startNotificationRetryWorker,
  stopNotificationRetryWorker,
} from "./delivery/notification.retry.js";
import type {
  ContestResultAnnouncedPayload,
  ContestSubmittedPayload,
  NotificationDomainEvent,
} from "./types/notification.types.js";

export {
  adminNotificationRouter,
  userNotificationRouter,
  persistNotificationsInTx,
  dispatchDeliveries,
  dispatchDeliveriesInBackground,
  processDueNotificationRetries,
  startNotificationRetryWorker,
  stopNotificationRetryWorker,
};

export type {
  NotificationDomainEvent,
  ContestSubmittedPayload,
  ContestResultAnnouncedPayload,
};

/**
 * Helper สำเร็จรูปสำหรับเหตุการณ์ที่ 7 (การส่งผลงานเข้าประกวด) และ 8 (ประกาศผลการประกวด)
 * เมื่อไม่มี Transaction ภายนอก ระบบจะเปิด Transaction บันทึกและสั่งส่งอีเมลให้ทันที
 */
export async function triggerStandaloneNotificationEvent(
  event: NotificationDomainEvent
): Promise<string[]> {
  const deliveryIds = await prisma.$transaction(async (tx) => {
    return persistNotificationsInTx(tx, event);
  });
  dispatchDeliveriesInBackground(deliveryIds);
  return deliveryIds;
}
