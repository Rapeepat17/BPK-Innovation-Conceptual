import { apiRequest } from "./api";
import type { DepartmentSummary } from "../types/auth";

export async function fetchDepartments(): Promise<DepartmentSummary[]> {
  return apiRequest<DepartmentSummary[]>("/api/departments");
}
