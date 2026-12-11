import type { AuthUser, UserRole } from "./auth";

export interface AdminUserItem extends AuthUser {
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  projectCount: number;
}

export interface CreateAdminUserPayload {
  employeeId: string;
  fullName: string;
  email: string;
  password: string;
  departmentId: number;
  phone?: string;
  position?: string;
  specialty?: string;
  role: UserRole;
}

export interface UpdateAdminUserPayload {
  fullName: string;
  email: string;
  departmentId: number;
  phone?: string;
  position?: string;
  specialty?: string;
  role: UserRole;
  password?: string;
}
