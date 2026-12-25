import { apiRequest } from "./api";
import type {
  AdminNotificationDeliveriesOverview,
  DeliveryStatus,
  MyNotificationsResponse,
  TemplateVariant,
} from "../types/notification";

export async function fetchMyNotifications(
  limit = 20
): Promise<MyNotificationsResponse> {
  return apiRequest<MyNotificationsResponse>(
    `/api/notifications/me?limit=${limit}`
  );
}

export async function markNotificationRead(
  notificationId: string
): Promise<{ notificationId: string; isRead: boolean }> {
  return apiRequest(`/api/notifications/${notificationId}/read`, {
    method: "PATCH",
  });
}

export async function markAllNotificationsRead(): Promise<{
  updatedCount: number;
}> {
  return apiRequest(`/api/notifications/read-all`, {
    method: "POST",
  });
}

export async function fetchAdminNotificationDeliveries(params?: {
  status?: DeliveryStatus | "";
  eventType?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<AdminNotificationDeliveriesOverview> {
  const qs = new URLSearchParams();
  if (params?.status) qs.set("status", params.status);
  if (params?.eventType) qs.set("eventType", params.eventType);
  if (params?.search?.trim()) qs.set("search", params.search.trim());
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));

  const queryStr = qs.toString();
  return apiRequest<AdminNotificationDeliveriesOverview>(
    `/api/admin/notifications/deliveries${queryStr ? `?${queryStr}` : ""}`
  );
}

export async function retryAdminNotificationDelivery(deliveryId: string): Promise<{
  deliveryId: string;
  status: DeliveryStatus;
  errorMessage?: string | null;
}> {
  return apiRequest(`/api/admin/notifications/deliveries/${deliveryId}/retry`, {
    method: "POST",
  });
}

export async function sendAdminTestOutlookEmail(payload: {
  toEmail: string;
  templateVariant: TemplateVariant;
}): Promise<{
  toEmail: string;
  templateVariant: TemplateVariant;
  provider: string;
  providerMessageId: string | null;
}> {
  return apiRequest(`/api/admin/notifications/test-email`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
