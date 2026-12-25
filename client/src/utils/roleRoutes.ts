import type { UserRole } from "../types/auth";

const ROLE_DASHBOARD_MAP: Record<UserRole, string> = {
  USER: "/user/dashboard",
  WORKING_TEAM: "/working-team/dashboard",
  ADMIN: "/admin/home",
};

export function getDashboardPathByRole(role: UserRole): string {
  return ROLE_DASHBOARD_MAP[role];
}

/**
 * ตรวจสอบและคัดกรอง URL ปลายทางหลังเข้าสู่ระบบ (สำหรับ Deep-Link จากอีเมล Outlook)
 * - ป้องกัน Open Redirect (อนุญาตเฉพาะ relative path ที่ขึ้นต้นด้วย / ตัวเดียว)
 * - ตรวจสอบสิทธิ์ตาม Role เบื้องต้น หาก Role ไม่ตรงกับเส้นทาง จะพากลับหน้าหลักของ Role นั้นแทน
 */
export function resolvePostLoginRedirectPath(
  rawRedirect: string | null | undefined,
  role: UserRole
): string {
  const fallback = getDashboardPathByRole(role);
  if (!rawRedirect) return fallback;

  const trimmed = rawRedirect.trim();
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.startsWith("/login") ||
    trimmed.startsWith("/register")
  ) {
    return fallback;
  }

  if (trimmed.startsWith("/admin") && role !== "ADMIN") {
    return fallback;
  }
  if (trimmed.startsWith("/working-team") && role !== "WORKING_TEAM") {
    return fallback;
  }
  if (trimmed.startsWith("/user") && role !== "USER") {
    return fallback;
  }

  return trimmed;
}
