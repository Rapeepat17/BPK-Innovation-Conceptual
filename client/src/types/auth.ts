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
  passwordHint?: string | null;
  isActive: boolean;
  department: DepartmentSummary;
}

export interface LoginPayload {
  employeeId: string;
  password: string;
}

export interface RegisterPayload {
  employeeId: string;
  fullName: string;
  email: string;
  password: string;
  passwordHint?: string;
  departmentId: number;
  phone: string;
  position: string;
  specialty?: string;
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

export interface UpdateProfilePayload {
  fullName: string;
  email: string;
  phone?: string;
  position?: string;
  specialty?: string;
  departmentId: number;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  passwordHint?: string;
}
