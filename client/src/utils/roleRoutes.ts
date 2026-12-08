import type { UserRole } from "../types/auth";

const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  USER: "/user/dashboard",
  WORKING_TEAM: "/working-team/dashboard",
  ADMIN: "/admin/home",
};

export function getDashboardPathByRole(role: UserRole): string {
  return ROLE_DASHBOARD_MAP[role];
}
