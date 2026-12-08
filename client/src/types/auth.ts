export type UserRole = "USER" | "ADMIN" | "WORKING_TEAM";

export interface DepartmentSummary {
  departmentId: number;
  departmentCode: string;
  departmentName: string;
}

export interface AuthUser {
  userId: string;
  departmentId: number;
  employeeId: string;
  username: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
  position: string | null;
  specialty: string | null;
  isActive: boolean;
  department: DepartmentSummary;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface AuthData {
  token: string;
  user: AuthUser;
}
