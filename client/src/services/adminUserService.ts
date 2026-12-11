import { apiRequest } from "./api";
import type { UserRole } from "../types/auth";
import type {
  AdminUserItem,
  CreateAdminUserPayload,
  UpdateAdminUserPayload,
} from "../types/adminUser";

export async function fetchAdminUsers(): Promise<AdminUserItem[]> {
  return apiRequest<AdminUserItem[]>("/api/admin/users");
}

export async function createAdminUser(
  payload: CreateAdminUserPayload
): Promise<AdminUserItem> {
  return apiRequest<AdminUserItem>("/api/admin/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUser(
  userId: string,
  payload: UpdateAdminUserPayload
): Promise<AdminUserItem> {
  return apiRequest<AdminUserItem>(`/api/admin/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUserRole(
  userId: string,
  role: UserRole
): Promise<AdminUserItem> {
  return apiRequest<AdminUserItem>(`/api/admin/users/${userId}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export async function updateAdminUserStatus(
  userId: string,
  isActive: boolean
): Promise<AdminUserItem> {
  return apiRequest<AdminUserItem>(`/api/admin/users/${userId}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}
