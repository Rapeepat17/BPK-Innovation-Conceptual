import prisma from "../../config/prisma.js";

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

export interface PublicDashboardSummary {
  totalProjects: number;
  inProgressCount: number;
  pendingReviewCount: number;
  revisionRequiredCount: number;
  closedCount: number;
  closureRate: number;
}

export interface YearOverYearSummary {
  previousFiscalYear: number;
  hasPreviousYearData: boolean;
  totalDelta: number;
  inProgressDelta: number;
  pendingReviewDelta: number;
  closedDelta: number;
  totalGrowthPercent: number | null;
}

export interface ProgramLevelBreakdownItem {
  levelCode: string;
  levelLabel: string;
  passesTwoThirdsRule: boolean;
  count: number;
  percentage: number;
}

export interface ContestSummary {
  eligibleCount: number;
  willSubmitCount: number;
  programLevels: ProgramLevelBreakdownItem[];
}

export interface StageBreakdownItem {
  stage: "PLAN" | "DO" | "STUDY" | "CLOSED";
  count: number;
}

export interface MonthlyTrendItem {
  monthKey: string;
  label: string;
  count: number;
}

export interface DepartmentBreakdownItem {
  departmentId: number;
  departmentCode: string;
  departmentName: string;
  count: number;
  percentage: number;
}

export interface ProjectTypeBreakdownItem {
  projectTypeId: number;
  typeCode: string;
  typeName: string;
  count: number;
  percentage: number;
}

export interface PublicDashboardData {
  selectedFiscalYear: number;
  availableFiscalYears: number[];
  summary: PublicDashboardSummary;
  yoy: YearOverYearSummary;
  contestSummary: ContestSummary;
  stageBreakdown: StageBreakdownItem[];
  monthlyTrend: MonthlyTrendItem[];
  departmentBreakdown: DepartmentBreakdownItem[];
  projectTypeBreakdown: ProjectTypeBreakdownItem[];
}

function buildLastSixMonths(
  now: Date
): Array<{ year: number; month: number; monthKey: string; label: string }> {
  const result: Array<{
    year: number;
    month: number;
    monthKey: string;
    label: string;
  }> = [];
  for (let offset = 5; offset >= 0; offset -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;
    result.push({
      year,
      month,
      monthKey,
      label: THAI_MONTH_SHORT[month],
    });
  }
  return result;
}

export async function getPublicDashboardSummary(
  requestedFiscalYear?: number
): Promise<PublicDashboardData> {
  const currentFiscalYear = new Date().getFullYear() + 543;

  const [distinctYears, departments, projectTypes, programLevelConfigs] =
    await Promise.all([
      prisma.projectCycle.findMany({
        distinct: ["fiscalYear"],
        select: { fiscalYear: true },
        orderBy: { fiscalYear: "desc" },
      }),
      prisma.department.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { departmentId: "asc" }],
        select: {
          departmentId: true,
          departmentCode: true,
          departmentName: true,
        },
      }),
      prisma.projectType.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { projectTypeId: "asc" }],
        select: {
          projectTypeId: true,
          typeCode: true,
          typeName: true,
        },
      }),
      prisma.programLevelConfig.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          levelCode: true,
          levelLabel: true,
          passesTwoThirdsRule: true,
        },
      }),
    ]);

  const yearSet = new Set<number>(distinctYears.map((item) => item.fiscalYear));
  yearSet.add(currentFiscalYear);
  const availableFiscalYears = Array.from(yearSet).sort((a, b) => b - a);

  const selectedFiscalYear =
    requestedFiscalYear && Number.isFinite(requestedFiscalYear)
      ? requestedFiscalYear
      : availableFiscalYears[0];
  const previousFiscalYear = selectedFiscalYear - 1;

  const [projects, prevProjects] = await Promise.all([
    prisma.project.findMany({
      where: {
        isActive: true,
        cycles: {
          some: {
            fiscalYear: selectedFiscalYear,
          },
        },
      },
      select: {
        projectId: true,
        departmentId: true,
        projectTypeId: true,
        cycles: {
          where: { fiscalYear: selectedFiscalYear },
          orderBy: { cycleNumber: "desc" },
          take: 1,
          select: {
            currentStage: true,
            cycleStatus: true,
            finalProgramLevel: true,
            contestEligible: true,
            contestDecision: true,
            updatedAt: true,
          },
        },
      },
    }),
    prisma.project.findMany({
      where: {
        isActive: true,
        cycles: {
          some: {
            fiscalYear: previousFiscalYear,
          },
        },
      },
      select: {
        projectId: true,
        cycles: {
          where: { fiscalYear: previousFiscalYear },
          orderBy: { cycleNumber: "desc" },
          take: 1,
          select: {
            currentStage: true,
            cycleStatus: true,
          },
        },
      },
    }),
  ]);

  const totalProjects = projects.length;
  let inProgressCount = 0;
  let pendingReviewCount = 0;
  let revisionRequiredCount = 0;
  let closedCount = 0;
  let eligibleCount = 0;
  let willSubmitCount = 0;

  const stageCounts: Record<"PLAN" | "DO" | "STUDY" | "CLOSED", number> = {
    PLAN: 0,
    DO: 0,
    STUDY: 0,
    CLOSED: 0,
  };

  const deptCounts = new Map<number, number>();
  const typeCounts = new Map<number, number>();
  const levelCounts = new Map<string, number>();

  const sixMonths = buildLastSixMonths(new Date());
  const monthCounts = new Map<string, number>(
    sixMonths.map((m) => [m.monthKey, 0])
  );

  for (const project of projects) {
    const cycle = project.cycles[0];
    if (!cycle) continue;

    stageCounts[cycle.currentStage] += 1;

    const isClosed =
      cycle.currentStage === "CLOSED" || cycle.cycleStatus === "CLOSED";
    if (isClosed) {
      closedCount += 1;
    } else if (cycle.cycleStatus !== "ARCHIVED") {
      inProgressCount += 1;
    }

    if (cycle.cycleStatus === "PENDING_REVIEW") {
      pendingReviewCount += 1;
    }
    if (cycle.cycleStatus === "REVISION_REQUIRED") {
      revisionRequiredCount += 1;
    }

    if (cycle.contestEligible) {
      eligibleCount += 1;
    }
    if (cycle.contestDecision === "WILL_SUBMIT") {
      willSubmitCount += 1;
    }
    if (cycle.finalProgramLevel) {
      levelCounts.set(
        cycle.finalProgramLevel,
        (levelCounts.get(cycle.finalProgramLevel) ?? 0) + 1
      );
    }

    deptCounts.set(
      project.departmentId,
      (deptCounts.get(project.departmentId) ?? 0) + 1
    );
    typeCounts.set(
      project.projectTypeId,
      (typeCounts.get(project.projectTypeId) ?? 0) + 1
    );

    const updated = cycle.updatedAt;
    const key = `${updated.getFullYear()}-${String(
      updated.getMonth() + 1
    ).padStart(2, "0")}`;
    if (monthCounts.has(key)) {
      monthCounts.set(key, (monthCounts.get(key) ?? 0) + 1);
    }
  }

  let prevInProgress = 0;
  let prevPending = 0;
  let prevClosed = 0;
  for (const project of prevProjects) {
    const cycle = project.cycles[0];
    if (!cycle) continue;
    const isClosed =
      cycle.currentStage === "CLOSED" || cycle.cycleStatus === "CLOSED";
    if (isClosed) {
      prevClosed += 1;
    } else if (cycle.cycleStatus !== "ARCHIVED") {
      prevInProgress += 1;
    }
    if (cycle.cycleStatus === "PENDING_REVIEW") {
      prevPending += 1;
    }
  }

  const prevTotal = prevProjects.length;
  const hasPreviousYearData = prevTotal > 0;

  const yoy: YearOverYearSummary = {
    previousFiscalYear,
    hasPreviousYearData,
    totalDelta: totalProjects - prevTotal,
    inProgressDelta: inProgressCount - prevInProgress,
    pendingReviewDelta: pendingReviewCount - prevPending,
    closedDelta: closedCount - prevClosed,
    totalGrowthPercent: hasPreviousYearData
      ? Math.round(((totalProjects - prevTotal) / prevTotal) * 100)
      : null,
  };

  const closureRate =
    totalProjects > 0
      ? Number(((closedCount / totalProjects) * 100).toFixed(1))
      : 0;

  const stageBreakdown: StageBreakdownItem[] = [
    { stage: "PLAN", count: stageCounts.PLAN },
    { stage: "DO", count: stageCounts.DO },
    { stage: "STUDY", count: stageCounts.STUDY },
    { stage: "CLOSED", count: stageCounts.CLOSED },
  ];

  const monthlyTrend: MonthlyTrendItem[] = sixMonths.map((m) => ({
    monthKey: m.monthKey,
    label: m.label,
    count: monthCounts.get(m.monthKey) ?? 0,
  }));

  const departmentBreakdown: DepartmentBreakdownItem[] = departments
    .map((dept) => {
      const count = deptCounts.get(dept.departmentId) ?? 0;
      const percentage =
        totalProjects > 0 ? Math.round((count / totalProjects) * 100) : 0;
      return {
        departmentId: dept.departmentId,
        departmentCode: dept.departmentCode,
        departmentName: dept.departmentName,
        count,
        percentage,
      };
    })
    .sort((a, b) => b.count - a.count || a.departmentId - b.departmentId);

  const projectTypeBreakdown: ProjectTypeBreakdownItem[] = projectTypes
    .map((pt) => {
      const count = typeCounts.get(pt.projectTypeId) ?? 0;
      const percentage =
        totalProjects > 0 ? Math.round((count / totalProjects) * 100) : 0;
      return {
        projectTypeId: pt.projectTypeId,
        typeCode: pt.typeCode,
        typeName: pt.typeName,
        count,
        percentage,
      };
    })
    .sort((a, b) => b.count - a.count || a.projectTypeId - b.projectTypeId);

  const totalEvaluatedLevels = Array.from(levelCounts.values()).reduce(
    (sum, v) => sum + v,
    0
  );

  const programLevels: ProgramLevelBreakdownItem[] = programLevelConfigs.map(
    (cfg) => {
      const count = levelCounts.get(cfg.levelCode) ?? 0;
      const percentage =
        totalEvaluatedLevels > 0
          ? Math.round((count / totalEvaluatedLevels) * 100)
          : 0;
      return {
        levelCode: cfg.levelCode,
        levelLabel: cfg.levelLabel,
        passesTwoThirdsRule: cfg.passesTwoThirdsRule,
        count,
        percentage,
      };
    }
  );

  return {
    selectedFiscalYear,
    availableFiscalYears,
    summary: {
      totalProjects,
      inProgressCount,
      pendingReviewCount,
      revisionRequiredCount,
      closedCount,
      closureRate,
    },
    yoy,
    contestSummary: {
      eligibleCount,
      willSubmitCount,
      programLevels,
    },
    stageBreakdown,
    monthlyTrend,
    departmentBreakdown,
    projectTypeBreakdown,
  };
}
