import prisma from "../../../config/prisma.js";
import { loadMailConfig } from "../config/mail.config.js";
import { deliverSingleEmailById } from "./notification.dispatcher.js";

let retryIntervalHandle: NodeJS.Timeout | null = null;
let isProcessingRetryBatch = false;

/**
 * ตรวจสอบและส่งซ้ำรายการอีเมลที่ค้าง (PENDING เกิน 2 นาที) หรือล้มเหลวที่ถึงเวลา nextRetryAt
 */
export async function processDueNotificationRetries(): Promise<number> {
  if (isProcessingRetryBatch) return 0;

  const config = loadMailConfig();
  if (config.providerMode === "disabled") return 0;

  isProcessingRetryBatch = true;
  try {
    const now = new Date();
    const stalePendingCutoff = new Date(now.getTime() - 2 * 60 * 1000);

    const dueDeliveries = await prisma.notificationDelivery.findMany({
      where: {
        attemptCount: { lt: config.maxRetryAttempts },
        OR: [
          {
            status: "FAILED",
            nextRetryAt: { not: null, lte: now },
          },
          {
            status: "PENDING",
            createdAt: { lte: stalePendingCutoff },
          },
        ],
      },
      orderBy: { createdAt: "asc" },
      take: 20,
      select: { deliveryId: true },
    });

    for (const item of dueDeliveries) {
      await deliverSingleEmailById(item.deliveryId);
    }

    return dueDeliveries.length;
  } catch (error) {
    console.error("[NotificationRetryWorker] Retry batch failed:", error);
    return 0;
  } finally {
    isProcessingRetryBatch = false;
  }
}

export function startNotificationRetryWorker(): void {
  if (retryIntervalHandle) return;

  const { retryPollSeconds, providerMode } = loadMailConfig();
  if (providerMode === "disabled") return;

  retryIntervalHandle = setInterval(() => {
    void processDueNotificationRetries();
  }, retryPollSeconds * 1000);

  // ไม่บล็อกการปิด Process หากมีการสั่ง Shutdown
  retryIntervalHandle.unref();
}

export function stopNotificationRetryWorker(): void {
  if (retryIntervalHandle) {
    clearInterval(retryIntervalHandle);
    retryIntervalHandle = null;
  }
}
