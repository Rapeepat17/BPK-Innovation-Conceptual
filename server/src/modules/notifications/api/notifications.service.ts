import prisma from "../../../config/prisma.js";
import type {
  DeliveryStatus,
  Prisma,
  TemplateVariant,
} from "../../../generated/prisma/index.js";
import { HttpError } from "../../../utils/httpError.js";
import {
  loadMailConfig,
  validateActiveMailConfig,
} from "../config/mail.config.js";
import { deliverSingleEmailById } from "../delivery/notification.dispatcher.js";
import { buildAbsoluteEmailActionUrl } from "../links/linkBuilder.js";
import { resolveMailTransportProvider } from "../providers/providerFactory.js";
import { renderEmailTemplate } from "../templates/templateRenderer.js";

export async function listMyNotifications(
  userId: string,
  limit = 30
) {
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const [items, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: safeLimit,
      select: {
        notificationId: true,
        cycleId: true,
        eventType: true,
        templateVariant: true,
        recipientRole: true,
        subject: true,
        message: true,
        targetPath: true,
        isRead: true,
        readAt: true,
        createdAt: true,
        cycle: {
          select: {
            project: {
              select: {
                projectId: true,
                projectCode: true,
                projectName: true,
              },
            },
          },
        },
      },
    }),
    prisma.notification.count({
      where: { userId, isRead: false },
    }),
  ]);

  return {
    unreadCount,
    items: items.map((n) => ({
      notificationId: n.notificationId,
      eventType: n.eventType,
      templateVariant: n.templateVariant,
      recipientRole: n.recipientRole,
      subject: n.subject,
      message: n.message,
      targetPath: n.targetPath,
      isRead: n.isRead,
      readAt: n.readAt,
      createdAt: n.createdAt,
      project: n.cycle?.project ?? null,
    })),
  };
}

export async function markNotificationAsRead(
  notificationId: string,
  userId: string
) {
  const existing = await prisma.notification.findFirst({
    where: { notificationId, userId },
    select: { notificationId: true, isRead: true },
  });

  if (!existing) {
    throw new HttpError(404, "ไม่พบรายการแจ้งเตือน");
  }

  if (!existing.isRead) {
    await prisma.notification.update({
      where: { notificationId },
      data: { isRead: true, readAt: new Date() },
    });
  }

  return { notificationId, isRead: true };
}

export async function markAllMyNotificationsAsRead(userId: string) {
  const res = await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  });
  return { updatedCount: res.count };
}

export interface ListAdminDeliveriesQuery {
  status?: DeliveryStatus;
  eventType?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export async function getAdminNotificationOverviewAndDeliveries(
  query: ListAdminDeliveriesQuery
) {
  const page = Math.max(1, Number(query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(query.limit || 20)));
  const skip = (page - 1) * limit;

  const where: Prisma.NotificationDeliveryWhereInput = {};
  if (query.status) {
    where.status = query.status;
  }

  const notificationFilter: Prisma.NotificationWhereInput = {};
  if (query.eventType && query.eventType.trim()) {
    notificationFilter.eventType = query.eventType.trim();
  }

  const trimmedSearch = (query.search ?? "").trim();
  if (trimmedSearch) {
    where.OR = [
      { recipientEmail: { contains: trimmedSearch, mode: "insensitive" } },
      {
        notification: {
          subject: { contains: trimmedSearch, mode: "insensitive" },
        },
      },
      {
        notification: {
          user: { fullName: { contains: trimmedSearch, mode: "insensitive" } },
        },
      },
      {
        notification: {
          cycle: {
            project: {
              projectCode: { contains: trimmedSearch, mode: "insensitive" },
            },
          },
        },
      },
    ];
  }

  if (Object.keys(notificationFilter).length > 0) {
    where.notification = notificationFilter;
  }

  const [deliveries, total, groupedCounts] = await Promise.all([
    prisma.notificationDelivery.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        notification: {
          select: {
            notificationId: true,
            eventType: true,
            eventKey: true,
            templateVariant: true,
            recipientRole: true,
            subject: true,
            targetPath: true,
            createdAt: true,
            user: {
              select: {
                userId: true,
                fullName: true,
                employeeId: true,
              },
            },
            cycle: {
              select: {
                project: {
                  select: {
                    projectId: true,
                    projectCode: true,
                    projectName: true,
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.notificationDelivery.count({ where }),
    prisma.notificationDelivery.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
  ]);

  const counts = {
    TOTAL: 0,
    SENT: 0,
    FAILED: 0,
    PENDING: 0,
    SKIPPED: 0,
  };
  for (const row of groupedCounts) {
    counts[row.status] = row._count._all;
    counts.TOTAL += row._count._all;
  }

  const mailConfig = loadMailConfig();
  const validation = validateActiveMailConfig(mailConfig);

  return {
    configStatus: {
      providerMode: mailConfig.providerMode,
      providerLabel: validation.providerLabel,
      isConfigured: validation.isConfigured,
      missingKeys: validation.missingKeys,
      senderDisplay:
        mailConfig.providerMode === "graph"
          ? mailConfig.graph.senderAddress || "(ยังไม่ได้ตั้งค่า)"
          : mailConfig.providerMode === "smtp"
            ? mailConfig.smtp.user || "(ยังไม่ได้ตั้งค่า)"
            : "ปิดการส่งอีเมล",
      appBaseUrl: mailConfig.appBaseUrl,
      maxRetryAttempts: mailConfig.maxRetryAttempts,
      blockedDomains: mailConfig.blockedDomains,
    },
    summary: counts,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    items: deliveries.map((d) => ({
      deliveryId: d.deliveryId,
      notificationId: d.notificationId,
      provider: d.provider,
      recipientEmail: d.recipientEmail,
      recipientName: d.notification.user.fullName,
      recipientEmployeeId: d.notification.user.employeeId,
      recipientRole: d.notification.recipientRole,
      eventType: d.notification.eventType,
      templateVariant: d.notification.templateVariant,
      subject: d.notification.subject,
      targetPath: d.notification.targetPath,
      project: d.notification.cycle?.project ?? null,
      status: d.status,
      attemptCount: d.attemptCount,
      sentAt: d.sentAt,
      lastAttemptAt: d.lastAttemptAt,
      nextRetryAt: d.nextRetryAt,
      providerMessageId: d.providerMessageId,
      errorMessage: d.errorMessage,
      createdAt: d.createdAt,
    })),
  };
}

export async function retryAdminNotificationDelivery(deliveryId: string) {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(deliveryId)) {
    throw new HttpError(400, "รหัสรายการส่งอีเมลไม่ถูกต้อง");
  }

  const result = await deliverSingleEmailById(deliveryId, {
    forceManualRetry: true,
  });
  if (!result) {
    throw new HttpError(404, "ไม่พบรายการส่งอีเมลที่ต้องการลองใหม่");
  }

  return result;
}

export async function sendAdminTestOutlookEmail(params: {
  toEmail: string;
  templateVariant?: TemplateVariant;
  actorUserId: string;
  actorName: string;
}) {
  const cleanedEmail = params.toEmail.trim();
  const basicEmailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!basicEmailRegex.test(cleanedEmail)) {
    throw new HttpError(400, "กรุณาระบุอีเมลปลายทางให้ถูกต้อง");
  }

  const provider = resolveMailTransportProvider();
  if (!provider) {
    throw new HttpError(
      400,
      "ระบบตั้งค่า MAIL_PROVIDER=disabled อยู่ กรุณาเปลี่ยนเป็น graph หรือ smtp ในไฟล์ .env ก่อนทดสอบ"
    );
  }

  const variant: TemplateVariant = params.templateVariant ?? "NEW_ASSIGNMENT";
  const variantSampleMeta: Record<
    TemplateVariant,
    { badge: string; headline: string; eventLabel: string; cta: string }
  > = {
    NEW_ASSIGNMENT: {
      badge: "งานที่ได้รับมอบหมาย (ทดสอบ)",
      headline: "ทดสอบรูปแบบอีเมลแจ้งงานที่ได้รับมอบหมาย (New Assignment)",
      eventLabel: "มอบหมายคณะทำงานพิจารณาโครงการ",
      cta: "เข้าสู่หน้าพิจารณาโครงการ",
    },
    ACTION_REQUIRED: {
      badge: "รอดำเนินการแก้ไข (ทดสอบ)",
      headline: "ทดสอบรูปแบบอีเมลแจ้งให้ดำเนินการแก้ไขเอกสาร (Action Required)",
      eventLabel: "ส่งกลับให้ปรับปรุงเอกสารโครงการ",
      cta: "ดูข้อเสนอแนะและอัปโหลดไฟล์แก้ไข",
    },
    STATUS_UPDATE: {
      badge: "อัปเดตสถานะ (ทดสอบ)",
      headline: "ทดสอบรูปแบบอีเมลแจ้งความคืบหน้าโครงการ (Status Update)",
      eventLabel: "แผนงานผ่านการพิจารณา เข้าสู่ขั้นตอน DO",
      cta: "เปิดดูสถานะโครงการ",
    },
    RESULT_ANNOUNCEMENT: {
      badge: "ประกาศผล (ทดสอบ)",
      headline: "ทดสอบรูปแบบอีเมลประกาศผลการประเมิน / ผลประกวด (Result Announcement)",
      eventLabel: "แจ้งผลการประเมินโครงการขั้น STUDY",
      cta: "ดูรายละเอียดผลการประเมิน",
    },
  };

  const meta = variantSampleMeta[variant];
  const occurredAtIso = new Date().toISOString();
  const subject = `[BPK Innovation] ทดสอบอีเมลแจ้งเตือน Outlook (${variant})`;
  const snapshotPayload = {
    templateVariant: variant,
    badgeLabel: meta.badge,
    recipientName: "ผู้รับการทดสอบระบบ",
    headline: meta.headline,
    projectName: "โครงการพัฒนาระบบแจ้งเตือนอัตโนมัติผ่าน Outlook (ตัวอย่างทดสอบ)",
    projectCode: "QC-TEST-001",
    projectTypeName: "CQI / นวัตกรรมบริการ",
    departmentName: "ศูนย์พัฒนาคุณภาพโรงพยาบาล",
    eventLabel: meta.eventLabel,
    stageLabel: "ทดสอบการเชื่อมต่อระบบอีเมล",
    actorName: params.actorName,
    detailTitle: "ข้อความทดสอบจากระบบ",
    detailMessage:
      "หากท่านได้รับอีเมลฉบับนี้ในกล่องจดหมาย Outlook และสามารถกดปุ่มด้านล่างเพื่อเข้าสู่ระบบได้ แสดงว่าการตั้งค่าระบบแจ้งเตือนทำงานได้สมบูรณ์",
    highlights: [
      { label: "ช่องทางการส่ง", value: provider.providerName },
      { label: "รูปแบบ Template", value: variant },
    ],
    occurredAtIso,
    targetPath: "/admin/settings",
    ctaLabel: meta.cta,
  };

  const rendered = renderEmailTemplate({
    ...snapshotPayload,
    actionUrl: buildAbsoluteEmailActionUrl("/admin/settings"),
  });

  const createdNotif = await prisma.notification.create({
    data: {
      userId: params.actorUserId,
      eventKey: `TEST_EMAIL:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`,
      eventType: "TEST_EMAIL",
      templateVariant: variant,
      recipientRole: "ADMIN",
      subject,
      message: `ส่งอีเมลทดสอบ (${variant}) ไปยัง ${cleanedEmail}`,
      targetPath: "/admin/settings",
      payloadJson: snapshotPayload as unknown as Prisma.InputJsonValue,
      isRead: true,
      readAt: new Date(),
    },
    select: { notificationId: true },
  });

  const now = new Date();
  try {
    const sendResult = await provider.send({
      to: cleanedEmail,
      subject,
      html: rendered.html,
      text: rendered.text,
    });

    await prisma.notificationDelivery.create({
      data: {
        notificationId: createdNotif.notificationId,
        channel: "EMAIL",
        provider: sendResult.provider,
        recipientEmail: cleanedEmail,
        status: "SENT",
        sentAt: now,
        lastAttemptAt: now,
        attemptCount: 1,
        providerMessageId: sendResult.providerMessageId,
      },
    });

    return {
      toEmail: cleanedEmail,
      templateVariant: variant,
      provider: sendResult.provider,
      providerMessageId: sendResult.providerMessageId,
    };
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : "Test email failed";
    await prisma.notificationDelivery.create({
      data: {
        notificationId: createdNotif.notificationId,
        channel: "EMAIL",
        provider: provider.providerName,
        recipientEmail: cleanedEmail,
        status: "FAILED",
        lastAttemptAt: now,
        attemptCount: 1,
        errorMessage: errMsg.slice(0, 1000),
      },
    });
    throw err;
  }
}
