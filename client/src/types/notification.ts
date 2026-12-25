import type { UserRole } from "./auth";

export type DeliveryStatus = "PENDING" | "SENT" | "FAILED" | "SKIPPED";

export type TemplateVariant =
  | "NEW_ASSIGNMENT"
  | "ACTION_REQUIRED"
  | "STATUS_UPDATE"
  | "RESULT_ANNOUNCEMENT";

export interface UserNotificationItem {
  notificationId: string;
  eventType: string;
  templateVariant: TemplateVariant | null;
  recipientRole: UserRole;
  subject: string;
  message: string;
  targetPath: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  project: {
    projectId: string;
    projectCode: string;
    projectName: string;
  } | null;
}

export interface MyNotificationsResponse {
  unreadCount: number;
  items: UserNotificationItem[];
}

export interface AdminDeliveryItem {
  deliveryId: string;
  notificationId: string;
  provider: string;
  recipientEmail: string;
  recipientName: string;
  recipientEmployeeId: string;
  recipientRole: UserRole;
  eventType: string;
  templateVariant: TemplateVariant | null;
  subject: string;
  targetPath: string | null;
  project: {
    projectId: string;
    projectCode: string;
    projectName: string;
  } | null;
  status: DeliveryStatus;
  attemptCount: number;
  sentAt: string | null;
  lastAttemptAt: string | null;
  nextRetryAt: string | null;
  providerMessageId: string | null;
  errorMessage: string | null;
  createdAt: string;
}

export interface AdminNotificationDeliveriesOverview {
  configStatus: {
    providerMode: "graph" | "smtp" | "disabled";
    providerLabel: string;
    isConfigured: boolean;
    missingKeys: string[];
    senderDisplay: string;
    appBaseUrl: string;
    maxRetryAttempts: number;
    blockedDomains: string[];
  };
  summary: {
    TOTAL: number;
    SENT: number;
    FAILED: number;
    PENDING: number;
    SKIPPED: number;
  };
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  items: AdminDeliveryItem[];
}
