import type { UserRole } from "../../../generated/prisma/index.js";
import { loadMailConfig } from "../config/mail.config.js";
import type { NotificationEventType } from "../types/notification.types.js";

/**
 * สร้าง Relative Path ไปยังหน้าในระบบตาม Role และเหตุการณ์
 * หมายเหตุ: ไม่แนบ Token หรือข้อมูลลับใดๆ ใน URL เพื่อบังคับผ่าน Auth/Role Guard ของ Frontend & Backend เสมอ
 */
export function buildTargetPathForEvent(params: {
  eventType: NotificationEventType;
  recipientRole: UserRole;
  projectId: string;
}): string {
  const safeProjectId = encodeURIComponent(params.projectId.trim());

  switch (params.recipientRole) {
    case "ADMIN": {
      if (
        params.eventType === "PROJECT_SUBMITTED" ||
        params.eventType === "PLAN_RESUBMITTED"
      ) {
        return `/admin/documents/${safeProjectId}`;
      }
      return `/admin/projects/${safeProjectId}`;
    }

    case "WORKING_TEAM": {
      return `/working-team/assigned/${safeProjectId}`;
    }

    case "USER":
    default: {
      if (params.eventType === "PROJECT_CLOSED") {
        return `/user/history/${safeProjectId}`;
      }
      return `/user/projects/${safeProjectId}`;
    }
  }
}

/**
 * สร้าง URL เต็มสำหรับปุ่มกดในอีเมล Outlook
 */
export function buildAbsoluteEmailActionUrl(targetPath: string): string {
  const { appBaseUrl } = loadMailConfig();
  const normalizedPath = targetPath.startsWith("/")
    ? targetPath
    : `/${targetPath}`;
  return `${appBaseUrl}${normalizedPath}`;
}
