import prisma from "../../config/prisma.js";

export type PublicPdcaStage = "PLAN" | "DO" | "STUDY" | "CLOSED";
export type PublicStatusTone = "info" | "warning" | "success" | "neutral";

export interface PublicTrackingItem {
  projectCode: string;
  typeCode: string;
  projectTitle: string;
  departmentName: string;
  projectType: string;
  ownerName: string;
  currentStage: PublicPdcaStage;
  currentStep: number;
  submittedAt: string | null;
  statusLabel: string;
  statusTone: PublicStatusTone;
  updatedAt: string;
  summary: string;
}

function resolveCurrentStepNumber(
  currentStage: string,
  cycleStatus: string,
  workingTeamCount: number
): number {
  if (cycleStatus === "CLOSED" || cycleStatus === "ARCHIVED") return 8;
  if (currentStage === "CLOSED") return 6;
  if (currentStage === "STUDY") return 5;
  if (currentStage === "DO") return 4;
  if (currentStage === "PLAN") {
    if (cycleStatus === "APPROVED") return 4;
    if (workingTeamCount > 0 || cycleStatus === "IN_PROGRESS") return 3;
    if (cycleStatus === "PENDING_REVIEW") return 2;
    return 1;
  }
  return 2;
}

const THAI_MONTH_SHORT = [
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

function formatThaiDateTime(date: Date): string {
  const day = date.getDate();
  const month = THAI_MONTH_SHORT[date.getMonth()] ?? "";
  const year = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${day} ${month} ${year} ${hh}:${mm}`;
}

function mapCycleStatus(
  stage: PublicPdcaStage,
  cycleStatus: string
): { label: string; tone: PublicStatusTone } {
  if (cycleStatus === "CLOSED" || cycleStatus === "ARCHIVED") {
    return { label: "ปิดโครงการสมบูรณ์", tone: "success" };
  }
  if (cycleStatus === "REVISION_REQUIRED") {
    return { label: `ส่งกลับปรับปรุง (${stage})`, tone: "warning" };
  }
  if (cycleStatus === "PENDING_REVIEW") {
    return {
      label:
        stage === "CLOSED"
          ? "รอ Admin ตรวจสอบและปิดโครงการ"
          : `รอพิจารณา (${stage})`,
      tone: "warning",
    };
  }
  if (cycleStatus === "APPROVED") {
    return { label: `ผ่านการพิจารณา (${stage})`, tone: "success" };
  }
  if (cycleStatus === "IN_PROGRESS") {
    return { label: `กำลังดำเนินการ (${stage})`, tone: "info" };
  }
  return { label: "แบบร่าง (Draft)", tone: "neutral" };
}

export async function searchPublicTrackingProjects(
  rawQuery: string
): Promise<PublicTrackingItem[]> {
  const q = rawQuery.trim();
  if (!q) {
    return [];
  }

  const projects = await prisma.project.findMany({
    where: {
      isActive: true,
      cycles: {
        some: {
          cycleStatus: { not: "DRAFT" },
        },
      },
      OR: [
        { projectCode: { contains: q, mode: "insensitive" } },
        { projectName: { contains: q, mode: "insensitive" } },
        {
          department: {
            departmentName: { contains: q, mode: "insensitive" },
          },
        },
      ],
    },
    select: {
      projectCode: true,
      projectName: true,
      description: true,
      updatedAt: true,
      projectType: {
        select: { typeCode: true, typeName: true },
      },
      department: {
        select: { departmentName: true },
      },
      owner: {
        select: { fullName: true },
      },
      cycles: {
        where: { cycleStatus: { not: "DRAFT" } },
        orderBy: { cycleNumber: "desc" },
        take: 1,
        select: {
          currentStage: true,
          cycleStatus: true,
          planSummary: true,
          startedAt: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: {
              workingTeams: { where: { isActive: true } },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  return projects.flatMap((project) => {
    const latestCycle = project.cycles[0];
    if (!latestCycle) {
      return [];
    }

    const stage = latestCycle.currentStage as PublicPdcaStage;
    const status = mapCycleStatus(stage, latestCycle.cycleStatus);
    const currentStep = resolveCurrentStepNumber(
      latestCycle.currentStage,
      latestCycle.cycleStatus,
      latestCycle._count.workingTeams
    );
    const submittedAt = (
      latestCycle.startedAt ?? latestCycle.createdAt
    ).toISOString();

    return [
      {
        projectCode: project.projectCode,
        typeCode: project.projectType.typeCode,
        projectTitle: project.projectName,
        departmentName: project.department.departmentName,
        projectType: project.projectType.typeName,
        ownerName: project.owner.fullName,
        currentStage: stage,
        currentStep,
        submittedAt,
        statusLabel: status.label,
        statusTone: status.tone,
        updatedAt: formatThaiDateTime(latestCycle.updatedAt),
        summary:
          latestCycle.planSummary?.trim() ||
          project.description?.trim() ||
          "อยู่ระหว่างดำเนินงานตามวงจรคุณภาพ PDCA",
      },
    ];
  });
}
