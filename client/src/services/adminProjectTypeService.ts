import { apiRequest } from "./api";
import type { AdminProjectTypeItem } from "../types/adminProjectType";

export async function fetchAdminProjectTypes(): Promise<AdminProjectTypeItem[]> {
  return apiRequest<AdminProjectTypeItem[]>("/api/admin/project-types");
}

export async function createAdminProjectType(
  typeName: string
): Promise<AdminProjectTypeItem> {
  return apiRequest<AdminProjectTypeItem>("/api/admin/project-types", {
    method: "POST",
    body: JSON.stringify({ typeName }),
  });
}

export async function deleteAdminProjectType(
  projectTypeId: number
): Promise<{ projectTypeId: number }> {
  return apiRequest<{ projectTypeId: number }>(
    `/api/admin/project-types/${projectTypeId}`,
    { method: "DELETE" }
  );
}
