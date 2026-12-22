const THAI_MONTHS_SHORT = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

export interface CycleLike {
  currentStage?: string;
  cycleStatus?: string;
  workingTeamCount?: number;
  workingTeams?: unknown[];
}

export function formatThaiDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  const day = d.getDate();
  const month = THAI_MONTHS_SHORT[d.getMonth()] ?? "";
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} ${hh}:${mm}`;
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isCycleClosed(cycle: CycleLike | null | undefined): boolean {
  const status = cycle?.cycleStatus;
  return status === "CLOSED" || status === "ARCHIVED";
}

export function getStageLabel(stage: string | undefined): string {
  switch (stage) {
    case "PLAN":
      return "Plan";
    case "DO":
      return "Do";
    case "STUDY":
      return "Study";
    case "CLOSED":
      return "Closed";
    default:
      return stage || "-";
  }
}

export function getStageStepBadge(stage: string | undefined): string {
  switch (stage) {
    case "PLAN":
      return "Step 1 · PLAN";
    case "DO":
      return "Step 2 · DO";
    case "STUDY":
      return "Step 3 · STUDY";
    case "CLOSED":
      return "Step 4 · CLOSED";
    default:
      return stage || "Step 1 · PLAN";
  }
}

export function getStatusBadgeInfo(cycle: CycleLike | null | undefined): {
  label: string;
  className: string;
} {
  const stage = cycle?.currentStage;
  const status = cycle?.cycleStatus;
  const teamCount =
    cycle?.workingTeamCount ?? cycle?.workingTeams?.length ?? 0;

  if (status === "CLOSED" || status === "ARCHIVED") {
    return {
      label: "ปิดโครงการแล้ว",
      className: "border-slate-200 bg-slate-100 text-slate-600",
    };
  }

  switch (status) {
    case "DRAFT":
      return {
        label: "แบบร่าง",
        className: "border-slate-200 bg-slate-100 text-slate-700",
      };
    case "PENDING_REVIEW":
      if (stage === "PLAN") {
        if (teamCount > 0) {
          return {
            label: "Working Team กำลังดำเนินการ (Plan)",
            className: "border-emerald-200 bg-emerald-50 text-emerald-700",
          };
        }
        return {
          label: "รอ Admin ตรวจสอบ & มอบหมาย Working Team",
          className: "border-amber-200 bg-amber-50 text-amber-700",
        };
      }
      if (stage === "STUDY") {
        return {
          label: "Working Team กำลังดำเนินการ (Study)",
          className: "border-emerald-200 bg-emerald-50 text-emerald-700",
        };
      }
      return {
        label:
          stage === "CLOSED"
            ? "รอ Admin ตรวจสอบ & ปิดโครงการ"
            : `รอพิจารณา (${getStageLabel(stage)})`,
        className: "border-amber-200 bg-amber-50 text-amber-700",
      };
    case "IN_PROGRESS":
      if (stage === "PLAN") {
        return {
          label: "Working Team กำลังดำเนินการ (Plan)",
          className: "border-emerald-200 bg-emerald-50 text-emerald-700",
        };
      }
      if (stage === "STUDY") {
        return {
          label: "Working Team กำลังดำเนินการ (Study)",
          className: "border-emerald-200 bg-emerald-50 text-emerald-700",
        };
      }
      return {
        label:
          stage === "DO"
            ? "กำลังดำเนินโครงการ · รอส่งผลงานฉบับเต็ม"
            : `กำลังดำเนินการ (${getStageLabel(stage)})`,
        className: "border-[#142B49]/20 bg-[#EAF0F6] text-[#142B49]",
      };
    case "REVISION_REQUIRED":
      return {
        label: `ส่งกลับแก้ไข (${getStageLabel(stage)})`,
        className: "border-[#C62845]/25 bg-[#FCECEF] text-[#C62845]",
      };
    case "APPROVED":
      return {
        label: `ผ่านการพิจารณา (${getStageLabel(stage)})`,
        className: "border-emerald-200 bg-emerald-50 text-emerald-700",
      };
    default:
      return {
        label: status || "กำลังดำเนินการ",
        className: "border-slate-200 bg-slate-100 text-slate-700",
      };
  }
}

export function resolveCurrentStepNumber(
  cycle: CycleLike | null | undefined
): number {
  if (!cycle) return 1;
  const { currentStage, cycleStatus } = cycle;
  const teamCount =
    cycle.workingTeamCount ?? cycle.workingTeams?.length ?? 0;

  if (cycleStatus === "CLOSED" || cycleStatus === "ARCHIVED") return 8;
  if (currentStage === "CLOSED") return 6;
  if (currentStage === "STUDY") return 5;
  if (currentStage === "DO") return 4;
  if (currentStage === "PLAN") {
    if (cycleStatus === "APPROVED") return 4;
    if (teamCount > 0 || cycleStatus === "IN_PROGRESS") return 3;
    if (cycleStatus === "PENDING_REVIEW") return 2;
    return 1;
  }
  return 2;
}

export function getNextActionMessage(
  cycle: CycleLike | null | undefined
): string {
  if (!cycle) return "ยังไม่มีข้อมูลรอบการดำเนินงาน";
  const { currentStage, cycleStatus } = cycle;
  const teamCount =
    cycle.workingTeamCount ?? cycle.workingTeams?.length ?? 0;

  if (cycleStatus === "CLOSED" || cycleStatus === "ARCHIVED") {
    return "โครงการนี้ปิดรอบการดำเนินงานเรียบร้อยแล้ว";
  }

  if (currentStage === "PLAN") {
    if (cycleStatus === "PENDING_REVIEW" && teamCount === 0) {
      return "ส่งแผนงานแล้ว Admin ตรวจบทสรุปจาก AI และเลือกกรรมการ (Judge) ที่เหมาะสมก่อนส่งต่อ";
    }
    if (cycleStatus === "IN_PROGRESS" || cycleStatus === "PENDING_REVIEW") {
      return "อยู่ระหว่างคณะทำงาน (Working Team) พิจารณาแผนงาน (PLAN)";
    }
    if (cycleStatus === "REVISION_REQUIRED") {
      return "คณะทำงานส่งกลับให้ปรับปรุงแผนงาน กรุณาตรวจสอบข้อเสนอแนะและส่งเอกสารแก้ไข";
    }
    if (cycleStatus === "APPROVED") {
      return "แผนงานผ่านการพิจารณาแล้ว พร้อมดำเนินการในขั้นตอนถัดไป (DO)";
    }
  }

  if (currentStage === "DO") {
    if (cycleStatus === "REVISION_REQUIRED") {
      return "คณะทำงานส่งกลับให้ปรับปรุงผลงาน กรุณาตรวจสอบข้อเสนอแนะและอัปโหลดไฟล์ผลงานฉบับแก้ไขในขั้น DO";
    }
    return "อยู่ระหว่างดำเนินโครงการและจัดทำผลงานฉบับเต็ม (DO)";
  }

  if (currentStage === "STUDY") {
    if (cycleStatus === "REVISION_REQUIRED") {
      return "คณะทำงานส่งกลับให้ปรับปรุงผลงาน กรุณาตรวจสอบข้อเสนอแนะและส่งเอกสารแก้ไข";
    }
    return "ส่งผลงานฉบับเต็มแล้ว อยู่ระหว่างคณะทำงานประเมินผลงาน (STUDY)";
  }

  if (currentStage === "CLOSED") {
    return "อยู่ระหว่างผู้ดูแลระบบ (Admin) ตรวจสอบความครบถ้วนและปิดโครงการ";
  }

  return "อยู่ระหว่างดำเนินการตามขั้นตอน PDCA";
}

export function getActorRoleBadge(actorRole: string): {
  label: string;
  className: string;
} {
  switch (actorRole) {
    case "USER":
      return { label: "User", className: "bg-[#EAF0F6] text-[#142B49]" };
    case "ADMIN":
      return { label: "Admin", className: "bg-[#FCECEF] text-[#C62845]" };
    case "WORKING_TEAM":
      return { label: "Working Team", className: "bg-emerald-50 text-emerald-700" };
    case "SYSTEM":
      return { label: "System", className: "bg-[#F5F6F8] text-[#64748B]" };
    default:
      return { label: actorRole, className: "bg-[#F5F6F8] text-[#64748B]" };
  }
}

const CORE_PROJECT_TYPE_PALETTE = [
  "border-[#142B49]/20 bg-[#EAF0F6] text-[#142B49]",
  "border-emerald-200 bg-emerald-50 text-emerald-700",
  "border-[#274766]/25 bg-[#EDF2F7] text-[#274766]",
  "border-amber-200 bg-amber-50 text-amber-800",
] as const;

const EXTRA_PROJECT_TYPE_PALETTE = [
  "border-rose-200 bg-rose-50 text-rose-700",
  "border-teal-200 bg-teal-50 text-teal-700",
  "border-indigo-200 bg-indigo-50 text-indigo-700",
  "border-cyan-200 bg-cyan-50 text-cyan-700",
  "border-fuchsia-200 bg-fuchsia-50 text-fuchsia-700",
  "border-orange-200 bg-orange-50 text-orange-700",
  "border-lime-200 bg-lime-50 text-lime-700",
  "border-pink-200 bg-pink-50 text-pink-700",
  "border-blue-200 bg-blue-50 text-blue-700",
  "border-purple-200 bg-purple-50 text-purple-700",
] as const;

/**
 * คืนค่า Tailwind badge classes สำหรับประเภทโครงการให้เหมือนกันทั้งระบบ
 * โดยแยกชุดสีของประเภทใหม่ไม่ให้ซ้ำกับ 4 ประเภทหลักที่มีอยู่
 */
export function getProjectTypeBadgeClass(
  projectTypeId: number,
  typeName = ""
): string {
  const lower = typeName.toLowerCase();
  if (lower.includes("simple")) return CORE_PROJECT_TYPE_PALETTE[0];
  if (lower.includes("intermediate")) return CORE_PROJECT_TYPE_PALETTE[1];
  if (lower.includes("stronger")) return CORE_PROJECT_TYPE_PALETTE[2];
  if (lower.includes("r2r") || lower.includes("research")) {
    return CORE_PROJECT_TYPE_PALETTE[3];
  }

  const normalizedId = Math.abs(Math.trunc(projectTypeId));
  const extraIndex =
    (normalizedId >= 5 ? normalizedId - 5 : normalizedId) %
    EXTRA_PROJECT_TYPE_PALETTE.length;
  return EXTRA_PROJECT_TYPE_PALETTE[extraIndex];
}
