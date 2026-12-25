import prisma from "../../../config/prisma.js";
import { loadMailConfig } from "../config/mail.config.js";
import { buildAbsoluteEmailActionUrl } from "../links/linkBuilder.js";
import { MailDeliveryError } from "../providers/mailProvider.interface.js";
import { resolveMailTransportProvider } from "../providers/providerFactory.js";
import {
  renderEmailFromStoredSnapshot,
  renderEmailTemplate,
} from "../templates/templateRenderer.js";
import type {
  DeliveryResultSummary,
  StoredEmailPayloadSnapshot,
} from "../types/notification.types.js";

const BACKOFF_MINUTES_BY_ATTEMPT = [1, 5, 15, 30, 60];

function computeNextRetryDate(
  attemptCount: number,
  maxRetryAttempts: number,
  isRetryable: boolean,
  retryAfterSeconds?: number
): Date | null {
  if (!isRetryable || attemptCount >= maxRetryAttempts) {
    return null;
  }

  if (retryAfterSeconds && retryAfterSeconds > 0) {
    return new Date(Date.now() + retryAfterSeconds * 1000);
  }

  const idx = Math.min(
    Math.max(0, attemptCount - 1),
    BACKOFF_MINUTES_BY_ATTEMPT.length - 1
  );
  const delayMinutes = BACKOFF_MINUTES_BY_ATTEMPT[idx] ?? 5;
  return new Date(Date.now() + delayMinutes * 60 * 1000);
}

/**
 * ส่งอีเมล 1 รายการตาม deliveryId พร้อมอัปเดตสถานะและคำนวณเวลา Retry
 */
export async function deliverSingleEmailById(
  deliveryId: string,
  options?: { forceManualRetry?: boolean }
): Promise<DeliveryResultSummary | null> {
  const config = loadMailConfig();
  const delivery = await prisma.notificationDelivery.findUnique({
    where: { deliveryId },
    include: {
      notification: {
        include: {
          user: {
            select: { fullName: true, email: true, isActive: true },
          },
          cycle: {
            select: {
              project: {
                select: { projectId: true, projectCode: true, projectName: true },
              },
            },
          },
        },
      },
    },
  });

  if (!delivery) return null;

  // ป้องกันการส่งซ้ำหากรายการนี้ส่งสำเร็จไปแล้ว
  if (delivery.status === "SENT" && !options?.forceManualRetry) {
    return {
      deliveryId: delivery.deliveryId,
      notificationId: delivery.notificationId,
      status: "SENT",
      provider: delivery.provider,
      providerMessageId: delivery.providerMessageId,
    };
  }

  const provider = resolveMailTransportProvider();
  if (!provider) {
    const updated = await prisma.notificationDelivery.update({
      where: { deliveryId },
      data: {
        status: "SKIPPED",
        provider: "DISABLED",
        errorMessage: "ระบบตั้งค่าปิดการส่งอีเมล (MAIL_PROVIDER=disabled)",
        nextRetryAt: null,
      },
    });
    return {
      deliveryId: updated.deliveryId,
      notificationId: updated.notificationId,
      status: updated.status,
      provider: updated.provider,
      errorMessage: updated.errorMessage,
    };
  }

  const snapshot = delivery.notification
    .payloadJson as StoredEmailPayloadSnapshot | null;

  const rendered = snapshot
    ? renderEmailFromStoredSnapshot(snapshot)
    : renderEmailTemplate({
        templateVariant: delivery.notification.templateVariant ?? "STATUS_UPDATE",
        badgeLabel: "แจ้งเตือนระบบ BPK Innovation",
        recipientName: delivery.notification.user.fullName,
        headline: delivery.notification.subject,
        projectName:
          delivery.notification.cycle?.project.projectName ??
          "โครงการพัฒนาคุณภาพ",
        projectCode:
          delivery.notification.cycle?.project.projectCode ?? "-",
        eventLabel: delivery.notification.eventType,
        detailMessage: delivery.notification.message,
        occurredAtIso: delivery.notification.createdAt.toISOString(),
        actionUrl: buildAbsoluteEmailActionUrl(
          delivery.notification.targetPath ?? "/"
        ),
        ctaLabel: "เปิดเข้าสู่ระบบ",
      });

  const now = new Date();
  const nextAttemptCount = delivery.attemptCount + 1;
  const recipientEmail =
    options?.forceManualRetry && delivery.notification.user.email
      ? delivery.notification.user.email.trim()
      : delivery.recipientEmail;

  try {
    const sendResult = await provider.send({
      to: recipientEmail,
      recipientName: delivery.notification.user.fullName,
      subject: delivery.notification.subject,
      html: rendered.html,
      text: rendered.text,
    });

    const updated = await prisma.notificationDelivery.update({
      where: { deliveryId },
      data: {
        provider: sendResult.provider,
        recipientEmail,
        status: "SENT",
        sentAt: now,
        lastAttemptAt: now,
        attemptCount: nextAttemptCount,
        providerMessageId: sendResult.providerMessageId,
        errorMessage: null,
        nextRetryAt: null,
      },
    });

    return {
      deliveryId: updated.deliveryId,
      notificationId: updated.notificationId,
      status: updated.status,
      provider: updated.provider,
      providerMessageId: updated.providerMessageId,
    };
  } catch (error) {
    const isMailErr = error instanceof MailDeliveryError;
    const isRetryable = isMailErr ? error.isRetryable : true;
    const errMsg =
      error instanceof Error ? error.message : "Unknown mail delivery error";

    const nextRetryAt = computeNextRetryDate(
      nextAttemptCount,
      config.maxRetryAttempts,
      isRetryable,
      isMailErr ? error.retryAfterSeconds : undefined
    );

    const updated = await prisma.notificationDelivery.update({
      where: { deliveryId },
      data: {
        provider: provider.providerName,
        recipientEmail,
        status: "FAILED",
        lastAttemptAt: now,
        attemptCount: nextAttemptCount,
        errorMessage: errMsg.slice(0, 1000),
        nextRetryAt,
      },
    });

    console.error(
      `[NotificationDispatcher] Failed delivery ${deliveryId} (attempt ${nextAttemptCount}/${config.maxRetryAttempts}):`,
      errMsg
    );

    return {
      deliveryId: updated.deliveryId,
      notificationId: updated.notificationId,
      status: updated.status,
      provider: updated.provider,
      errorMessage: updated.errorMessage,
    };
  }
}

/**
 * ส่งอีเมลหลายรายการตามลำดับ
 */
export async function dispatchDeliveries(
  deliveryIds: string[]
): Promise<DeliveryResultSummary[]> {
  const results: DeliveryResultSummary[] = [];
  for (const id of deliveryIds) {
    const res = await deliverSingleEmailById(id);
    if (res) results.push(res);
  }
  return results;
}

/**
 * สั่งส่งอีเมลแบบ Non-Blocking (Post-Commit) เพื่อไม่ให้ขวาง HTTP Response ของผู้ใช้
 */
export function dispatchDeliveriesInBackground(deliveryIds: string[]): void {
  if (!deliveryIds || deliveryIds.length === 0) return;

  setImmediate(() => {
    void dispatchDeliveries(deliveryIds).catch((err) => {
      console.error(
        "[NotificationDispatcher] Unhandled background dispatch error:",
        err
      );
    });
  });
}
