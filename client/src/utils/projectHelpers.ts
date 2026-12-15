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
      return {
        label:
          stage === "PLAN"
            ? "รอ Admin ตรวจสอบ & มอบหมาย Working Team"
            : stage === "CLOSED"
              ? "รอ Admin ตรวจสอบ & ปิดโครงการ"
              : `รอพิจารณา (${getStageLabel(stage)})`,
        className: "border-amber-200 bg-amber-50 text-amber-700",
      };
    case "IN_PROGRESS":
      return {
        label:
          stage === "DO"
            ? "กำลังดำเนินโครงการ · รอส่งผลงานฉบับเต็ม"
            : `กำลังดำเนินการ (${getStageLabel(stage)})`,
        className: "border-sky-200 bg-sky-50 text-sky-700",
      };
    case "REVISION_REQUIRED":
      return {
        label: `ส่งกลับแก้ไข (${getStageLabel(stage)})`,
        className: "border-rose-200 bg-rose-50 text-rose-700",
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
      return { label: "ผู้ส่งผลงาน", className: "bg-sky-50 text-sky-700" };
    case "ADMIN":
      return { label: "ผู้ดูแลระบบ", className: "bg-indigo-50 text-indigo-700" };
    case "WORKING_TEAM":
      return { label: "คณะทำงาน", className: "bg-emerald-50 text-emerald-700" };
    case "SYSTEM":
      return { label: "ระบบอัตโนมัติ", className: "bg-slate-100 text-slate-600" };
    default:
      return { label: actorRole, className: "bg-slate-100 text-slate-600" };
  }
}
