import type { UserRole } from "../generated/prisma/index.js";

export interface AuthenticatedUser {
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
  passwordHint: string | null;
  isActive: boolean;
  department: {
    departmentId: number;
    departmentCode: string;
    departmentName: string;
  };
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}
