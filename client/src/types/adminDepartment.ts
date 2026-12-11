import type { DepartmentSummary } from "./auth";

export interface AdminDepartmentItem extends DepartmentSummary {
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
