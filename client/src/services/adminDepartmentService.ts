import { apiRequest } from "./api";
import type { AdminDepartmentItem } from "../types/adminDepartment";

export async function fetchAdminDepartments(): Promise<AdminDepartmentItem[]> {
  return apiRequest<AdminDepartmentItem[]>("/api/admin/departments");
}

export async function createAdminDepartment(
  departmentName: string
): Promise<AdminDepartmentItem> {
  return apiRequest<AdminDepartmentItem>("/api/admin/departments", {
    method: "POST",
    body: JSON.stringify({ departmentName }),
  });
}

export async function deleteAdminDepartment(
  departmentId: number
): Promise<{ departmentId: number }> {
  return apiRequest<{ departmentId: number }>(
    `/api/admin/departments/${departmentId}`,
    { method: "DELETE" }
  );
}
