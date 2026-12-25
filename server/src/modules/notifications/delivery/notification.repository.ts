import type { Prisma } from "../../../generated/prisma/index.js";
import {
  loadMailConfig,
  validateActiveMailConfig,
} from "../config/mail.config.js";
import { buildNotificationsForDomainEvent } from "../events/eventCatalog.js";
import type { NotificationDomainEvent } from "../types/notification.types.js";

/**
 * บันทึก Notification และ NotificationDelivery ภายใน Database Transaction เดียวกับ Workflow
 * - ป้องกันการสร้างซ้ำด้วย unique key (userId + eventKey)
 * - คืนค่า deliveryIds เฉพาะรายการใหม่ที่สถานะเป็น PENDING เพื่อนำไปส่งอีเมลหลัง Transaction Commit
 */
export async function persistNotificationsInTx(
  tx: Prisma.TransactionClient,
  event: NotificationDomainEvent
): Promise<string[]> {
  const preparedList = await buildNotificationsForDomainEvent(tx, event);
  if (preparedList.length === 0) return [];

  const mailConfig = loadMailConfig();
  const validation = validateActiveMailConfig(mailConfig);
  const queuedDeliveryIds: string[] = [];

  for (const item of preparedList) {
    // ตรวจสอบว่าเคยสร้าง Notification สำหรับ userId + eventKey นี้ไปแล้วหรือยัง (ป้องกันส่งซ้ำ)
    const existing = await tx.notification.findUnique({
      where: {
        userId_eventKey: {
          userId: item.userId,
          eventKey: item.eventKey,
        },
      },
      select: { notificationId: true },
    });

    if (existing) {
      continue;
    }

    const createdNotification = await tx.notification.create({
      data: {
        userId: item.userId,
        cycleId: item.cycleId,
        eventKey: item.eventKey,
        eventType: item.eventType,
        templateVariant: item.templateVariant,
        recipientRole: item.recipientRole,
        subject: item.subject.slice(0, 255),
        message: item.message,
        targetPath: item.targetPath,
        payloadJson: item.templateData as unknown as Prisma.InputJsonValue,
      },
      select: { notificationId: true },
    });

    const isDisabledMode = mailConfig.providerMode === "disabled";
    const shouldSkip = item.isBlockedDomain || isDisabledMode;
    const skipReason = item.isBlockedDomain
      ? `ข้ามการส่งอีเมลไปยังโดเมนสำหรับทดสอบ (${item.recipientEmail})`
      : isDisabledMode
        ? "ระบบตั้งค่าปิดการส่งอีเมล (MAIL_PROVIDER=disabled)"
        : null;

    const delivery = await tx.notificationDelivery.create({
      data: {
        notificationId: createdNotification.notificationId,
        channel: "EMAIL",
        provider: validation.providerLabel,
        recipientEmail: item.recipientEmail,
        status: shouldSkip ? "SKIPPED" : "PENDING",
        errorMessage: skipReason,
      },
      select: { deliveryId: true, status: true },
    });

    if (delivery.status === "PENDING") {
      queuedDeliveryIds.push(delivery.deliveryId);
    }
  }

  return queuedDeliveryIds;
}
