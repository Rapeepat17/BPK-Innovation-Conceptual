import type { AdminProjectStage } from "../types/adminProject";

export interface AdminStatusCycleLike {
  currentStage?: string;
  cycleStatus?: string;
  workingTeamCount?: number;
  workingTeams?: unknown[];
}

export type AdminProjectStatusKey =
  | "DRAFT"
  | "PLAN_AWAITING_ADMIN"
  | "PLAN_AWAITING_WORKING_TEAM"
  | "PLAN_IN_PROGRESS"
  | "PLAN_REVISION_REQUIRED"
  | "PLAN_APPROVED"
  | "DO_IN_PROGRESS"
  | "DO_AWAITING_REVIEW"
  | "DO_REVISION_REQUIRED"
  | "STUDY_IN_PROGRESS"
  | "STUDY_REVISION_REQUIRED"
  | "STUDY_AWAITING_ADMIN_CLOSE"
  | "CLOSED"
  | "ARCHIVED"
  | "UNKNOWN";

export type AdminProjectStatusTone =
  | "draft"
  | "pending"
  | "progress"
  | "revision"
  | "approved"
  | "closed"
  | "archived";

export interface AdminProjectStatusInfo {
  key: AdminProjectStatusKey;
  label: string;
  className: string;
  tone: AdminProjectStatusTone;
}

type KnownAdminProjectStatusKey = Exclude<AdminProjectStatusKey, "UNKNOWN">;

const TONE_STYLES: Record<AdminProjectStatusTone, string> = {
  draft: "border-[#E2E8F0] bg-[#F5F6F8] text-[#64748B]",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  progress: "border-[#142B49]/20 bg-[#EAF0F6] text-[#142B49]",
  revision: "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  closed: "border-[#142B49]/15 bg-[#EDF2F7] text-[#1B2D40]",
  archived: "border-[#E2E8F0] bg-[#F5F6F8] text-[#64748B]",
};

const STATUS_DEFINITIONS: Record<
  KnownAdminProjectStatusKey,
  { label: string; tone: AdminProjectStatusTone }
> = {
  DRAFT: { label: "แบบร่าง", tone: "draft" },
  PLAN_AWAITING_ADMIN: {
    label: "รอ Admin ตรวจสอบ & มอบหมาย Working Team",
    tone: "pending",
  },
  PLAN_AWAITING_WORKING_TEAM: {
    label: "Working Team กำลังดำเนินการ (Plan)",
    tone: "approved",
  },
  PLAN_IN_PROGRESS: {
    label: "Working Team กำลังดำเนินการ (Plan)",
    tone: "approved",
  },
  PLAN_REVISION_REQUIRED: { label: "ส่งกลับแก้ไขแผนงาน", tone: "revision" },
  PLAN_APPROVED: { label: "แผนงานผ่านการพิจารณา", tone: "approved" },
  DO_IN_PROGRESS: {
    label: "อยู่ระหว่างดำเนินโครงการ (DO)",
    tone: "progress",
  },
  DO_AWAITING_REVIEW: { label: "รอตรวจผลงาน (DO)", tone: "pending" },
  DO_REVISION_REQUIRED: {
    label: "ส่งกลับแก้ไขผลงาน (DO)",
    tone: "revision",
  },
  STUDY_IN_PROGRESS: {
    label: "Working Team กำลังดำเนินการ (Study)",
    tone: "approved",
  },
  STUDY_REVISION_REQUIRED: {
    label: "ส่งกลับแก้ไขผลงาน (STUDY)",
    tone: "revision",
  },
  STUDY_AWAITING_ADMIN_CLOSE: {
    label: "ประเมินครบแล้ว · รอ Admin ปิดโครงการ",
    tone: "pending",
  },
  CLOSED: { label: "ปิดโครงการแล้ว", tone: "closed" },
  ARCHIVED: { label: "เก็บถาวร", tone: "archived" },
};

const KNOWN_STATUS_KEYS = Object.keys(
  STATUS_DEFINITIONS
) as KnownAdminProjectStatusKey[];

export const ADMIN_PROJECT_STATUS_OPTIONS = KNOWN_STATUS_KEYS.map((key) => ({
  key,
  label: STATUS_DEFINITIONS[key].label,
}));

function buildStatusInfo(key: KnownAdminProjectStatusKey): AdminProjectStatusInfo {
  const definition = STATUS_DEFINITIONS[key];
  return {
    key,
    label: definition.label,
    tone: definition.tone,
    className: TONE_STYLES[definition.tone],
  };
}

export function resolveAdminProjectStatus(
  cycle: AdminStatusCycleLike | null
): AdminProjectStatusInfo {
  if (!cycle) {
    return buildStatusInfo("DRAFT");
  }

  const { currentStage, cycleStatus, workingTeamCount, workingTeams } = cycle;
  const teamCount = workingTeamCount ?? workingTeams?.length ?? 0;

  if (cycleStatus === "ARCHIVED") return buildStatusInfo("ARCHIVED");
  if (cycleStatus === "CLOSED") return buildStatusInfo("CLOSED");
  if (currentStage === "CLOSED") {
    if (cycleStatus === "REVISION_REQUIRED") {
      return buildStatusInfo("DO_REVISION_REQUIRED");
    }
    return buildStatusInfo("STUDY_AWAITING_ADMIN_CLOSE");
  }

  if (currentStage === "STUDY") {
    if (cycleStatus === "REVISION_REQUIRED") {
      return buildStatusInfo("STUDY_REVISION_REQUIRED");
    }
    if (cycleStatus === "APPROVED") {
      return buildStatusInfo("STUDY_AWAITING_ADMIN_CLOSE");
    }
    if (cycleStatus === "PENDING_REVIEW" || cycleStatus === "IN_PROGRESS") {
      return buildStatusInfo("STUDY_IN_PROGRESS");
    }
  }

  if (currentStage === "DO") {
    if (cycleStatus === "REVISION_REQUIRED") {
      return buildStatusInfo("DO_REVISION_REQUIRED");
    }
    if (cycleStatus === "PENDING_REVIEW") {
      return buildStatusInfo("DO_AWAITING_REVIEW");
    }
    return buildStatusInfo("DO_IN_PROGRESS");
  }

  if (currentStage === "PLAN") {
    if (cycleStatus === "DRAFT") return buildStatusInfo("DRAFT");
    if (cycleStatus === "REVISION_REQUIRED") {
      return buildStatusInfo("PLAN_REVISION_REQUIRED");
    }
    if (cycleStatus === "APPROVED") return buildStatusInfo("PLAN_APPROVED");
    if (cycleStatus === "PENDING_REVIEW") {
      return teamCount > 0
        ? buildStatusInfo("PLAN_AWAITING_WORKING_TEAM")
        : buildStatusInfo("PLAN_AWAITING_ADMIN");
    }
    return buildStatusInfo("PLAN_IN_PROGRESS");
  }

  return {
    key: "UNKNOWN",
    label: `${currentStage} · ${cycleStatus}`,
    tone: "draft",
    className: TONE_STYLES.draft,
  };
}

const STAGE_BADGE_STYLES: Record<AdminProjectStage, string> = {
  PLAN: "border-amber-200 bg-amber-50 text-amber-700",
  DO: "border-[#142B49]/20 bg-[#EAF0F6] text-[#142B49]",
  STUDY: "border-[#274766]/25 bg-[#EDF2F7] text-[#274766]",
  CLOSED: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

export function getAdminStageBadgeStyle(
  stage: AdminProjectStage | undefined
): string {
  if (!stage) return "border-slate-200 bg-slate-100 text-slate-600";
  return STAGE_BADGE_STYLES[stage];
}

/**
 * สถานะที่ถือว่า "ปิดโครงการแล้ว" สำหรับ tab ของ Admin
 * (stage CLOSED แต่ยังไม่ปิดจริง ต้องนับเป็น "กำลังดำเนินการ" เพื่อให้ Admin กดปิด)
 */
export function isAdminCycleClosed(
  cycle: AdminStatusCycleLike | null
): boolean {
  return cycle?.cycleStatus === "CLOSED" || cycle?.cycleStatus === "ARCHIVED";
}

export function canCloseAdminProject(
  cycle: AdminStatusCycleLike | null
): boolean {
  return resolveAdminProjectStatus(cycle).key === "STUDY_AWAITING_ADMIN_CLOSE";
}
