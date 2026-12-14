import prisma from "../../config/prisma.js";
import {
  getPublicDashboardSummary,
  type PublicDashboardData,
} from "../public-dashboard/publicDashboard.service.js";

export interface AdminScoreSummary {
  averageScore: number | null;
  evaluatedProjectCount: number;
}

export interface FiscalYearComparisonItem {
  fiscalYear: number;
  totalProjects: number;
  closedCount: number;
}

export interface WorkingTeamMemberOverview {
  userId: string;
  fullName: string;
  departmentName: string;
  specialty: string | null;
  position: string | null;
  assignedCount: number;
  pendingCount: number;
  completedCount: number;
  progressPercent: number;
}

export interface WorkingTeamProjectOverview {
  projectId: string;
  projectCode: string;
  projectName: string;
  currentStage: string;
  cycleStatus: string;
  assignedReviewers: Array<{
    userId: string;
    fullName: string;
    hasCompleted: boolean;
  }>;
  completedCount: number;
  totalCount: number;
}

export interface WorkingTeamOverviewData {
  summary: {
    assignedProjectsCount: number;
    pendingReviewCount: number;
    completedReviewCount: number;
  };
  members: WorkingTeamMemberOverview[];
  projects: WorkingTeamProjectOverview[];
}

export interface RecentActivityItem {
  auditLogId: string;
  action: string;
  category: string;
  subType: string | null;
  entityType: string;
  entityId: string;
  actorName: string;
  actorRole: string;
  departmentName: string | null;
  description: string | null;
  createdAt: string;
}

export interface AdminDashboardData extends PublicDashboardData {
  scoreSummary: AdminScoreSummary;
  fiscalYearComparison: FiscalYearComparisonItem[];
  workingTeamOverview: WorkingTeamOverviewData;
  recentActivities: RecentActivityItem[];
}

export async function getAdminDashboardSummary(
  requestedFiscalYear?: number
): Promise<AdminDashboardData> {
  const baseData = await getPublicDashboardSummary(requestedFiscalYear);
  const selectedYear = baseData.selectedFiscalYear;

  const [
    yearCyclesWithScores,
    allCyclesByYear,
    workingTeamUsers,
    cycleAssignments,
    auditLogs,
    statusHistories,
  ] = await Promise.all([
    prisma.projectCycle.findMany({
      where: { fiscalYear: selectedYear },
      select: {
        cycleId: true,
        approvedReviewRound: {
          select: {
            averageTotalScore: true,
          },
        },
        reviewRounds: {
          where: { averageTotalScore: { not: null } },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            averageTotalScore: true,
          },
        },
      },
    }),
    prisma.projectCycle.findMany({
      select: {
        fiscalYear: true,
        cycleStatus: true,
        currentStage: true,
      },
    }),
    prisma.user.findMany({
      where: { role: "WORKING_TEAM", isActive: true },
      orderBy: { fullName: "asc" },
      select: {
        userId: true,
        fullName: true,
        position: true,
        specialty: true,
        department: {
          select: {
            departmentName: true,
          },
        },
      },
    }),
    prisma.cycleWorkingTeam.findMany({
      where: {
        isActive: true,
        cycle: {
          fiscalYear: selectedYear,
        },
      },
      select: {
        userId: true,
        cycleId: true,
        cycle: {
          select: {
            cycleId: true,
            currentStage: true,
            cycleStatus: true,
            project: {
              select: {
                projectId: true,
                projectCode: true,
                projectName: true,
              },
            },
            reviewRounds: {
              orderBy: { createdAt: "desc" },
              select: {
                reviewStage: true,
                reviews: {
                  select: {
                    reviewerId: true,
                    reviewStatus: true,
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        auditLogId: true,
        action: true,
        category: true,
        subType: true,
        entityType: true,
        entityId: true,
        actorNameSnapshot: true,
        actorRole: true,
        description: true,
        createdAt: true,
        user: {
          select: {
            department: {
              select: {
                departmentName: true,
              },
            },
          },
        },
      },
    }),
    prisma.statusHistory.findMany({
      orderBy: { createdAt: "desc" },
      take: 100,
      select: {
        statusHistoryId: true,
        actorRole: true,
        oldStage: true,
        newStage: true,
        newStatus: true,
        actionLabel: true,
        changeReason: true,
        createdAt: true,
        cycle: {
          select: {
            project: {
              select: {
                projectId: true,
                projectCode: true,
                projectName: true,
              },
            },
          },
        },
        changedByUser: {
          select: {
            fullName: true,
            department: {
              select: {
                departmentName: true,
              },
            },
          },
        },
      },
    }),
  ]);

  // 1. Score Summary
  const scores: number[] = [];
  for (const cycle of yearCyclesWithScores) {
    const rawScore =
      cycle.approvedReviewRound?.averageTotalScore ??
      cycle.reviewRounds[0]?.averageTotalScore ??
      null;
    if (rawScore !== null && rawScore !== undefined) {
      const numeric = Number(rawScore);
      if (Number.isFinite(numeric)) {
        scores.push(numeric);
      }
    }
  }

  const averageScore =
    scores.length > 0
      ? Number(
          (scores.reduce((acc, s) => acc + s, 0) / scores.length).toFixed(1)
        )
      : null;

  // 2. Fiscal Year Comparison (at least 3 years up to max year)
  const currentYear = new Date().getFullYear();
  const yearMap = new Map<number, { total: number; closed: number }>();

  for (const c of allCyclesByYear) {
    const entry = yearMap.get(c.fiscalYear) ?? { total: 0, closed: 0 };
    entry.total += 1;
    if (c.cycleStatus === "CLOSED" || c.cycleStatus === "ARCHIVED") {
      entry.closed += 1;
    }
    yearMap.set(c.fiscalYear, entry);
  }

  const maxYear = Math.max(
    currentYear,
    selectedYear,
    ...Array.from(yearMap.keys())
  );
  const comparisonYears = Array.from(
    new Set([maxYear - 2, maxYear - 1, maxYear, ...Array.from(yearMap.keys())])
  )
    .sort((a, b) => a - b)
    .slice(-3);

  const fiscalYearComparison: FiscalYearComparisonItem[] = comparisonYears.map(
    (fy) => {
      const stats = yearMap.get(fy) ?? { total: 0, closed: 0 };
      return {
        fiscalYear: fy,
        totalProjects: stats.total,
        closedCount: stats.closed,
      };
    }
  );

  // 3. Working Team Overview
  const memberStatsMap = new Map<
    string,
    { assigned: number; pending: number; completed: number }
  >();
  for (const u of workingTeamUsers) {
    memberStatsMap.set(u.userId, { assigned: 0, pending: 0, completed: 0 });
  }

  const projectMap = new Map<string, WorkingTeamProjectOverview>();
  let totalPendingReviews = 0;
  let totalCompletedReviews = 0;

  for (const assignment of cycleAssignments) {
    const { cycle, userId } = assignment;
    const latestRound = cycle.reviewRounds[0];
    const userReview = latestRound?.reviews.find(
      (r) => r.reviewerId === userId
    );
    const isClosedOrDone =
      cycle.cycleStatus === "CLOSED" ||
      cycle.cycleStatus === "ARCHIVED" ||
      cycle.currentStage === "CLOSED" ||
      userReview?.reviewStatus === "COMPLETED";

    const mStat = memberStatsMap.get(userId) ?? {
      assigned: 0,
      pending: 0,
      completed: 0,
    };
    mStat.assigned += 1;
    if (isClosedOrDone) {
      mStat.completed += 1;
      totalCompletedReviews += 1;
    } else {
      mStat.pending += 1;
      totalPendingReviews += 1;
    }
    memberStatsMap.set(userId, mStat);

    const existingProject = projectMap.get(cycle.project.projectId) ?? {
      projectId: cycle.project.projectId,
      projectCode: cycle.project.projectCode,
      projectName: cycle.project.projectName,
      currentStage: cycle.currentStage,
      cycleStatus: cycle.cycleStatus,
      assignedReviewers: [],
      completedCount: 0,
      totalCount: 0,
    };

    const userObj = workingTeamUsers.find((u) => u.userId === userId);
    existingProject.assignedReviewers.push({
      userId,
      fullName: userObj?.fullName ?? "คณะทำงาน",
      hasCompleted: isClosedOrDone,
    });
    existingProject.totalCount += 1;
    if (isClosedOrDone) {
      existingProject.completedCount += 1;
    }
    projectMap.set(cycle.project.projectId, existingProject);
  }

  const members: WorkingTeamMemberOverview[] = workingTeamUsers
    .map((u) => {
      const stat = memberStatsMap.get(u.userId) ?? {
        assigned: 0,
        pending: 0,
        completed: 0,
      };
      const progressPercent =
        stat.assigned > 0
          ? Math.round((stat.completed / stat.assigned) * 100)
          : 0;
      return {
        userId: u.userId,
        fullName: u.fullName,
        departmentName: u.department.departmentName,
        specialty: u.specialty,
        position: u.position,
        assignedCount: stat.assigned,
        pendingCount: stat.pending,
        completedCount: stat.completed,
        progressPercent,
      };
    })
    .sort((a, b) => b.assignedCount - a.assignedCount);

  const projectAssignments = Array.from(projectMap.values());

  // 4. Recent Activities (AuditLogs + StatusHistories fallback)
  const auditActivities: RecentActivityItem[] = auditLogs.map((log) => ({
    auditLogId: log.auditLogId,
    action: log.action,
    category: log.category,
    subType: log.subType,
    entityType: log.entityType,
    entityId: log.entityId,
    actorName: log.actorNameSnapshot,
    actorRole: log.actorRole,
    departmentName: log.user?.department?.departmentName ?? null,
    description: log.description,
    createdAt: log.createdAt.toISOString(),
  }));

  const historyActivities: RecentActivityItem[] = [];
  for (const h of statusHistories) {
    const project = h.cycle.project;
    const hTime = h.createdAt.getTime();
    const hasMatchingAudit = auditActivities.some(
      (a) =>
        a.entityType === "PROJECT" &&
        a.entityId === project.projectId &&
        Math.abs(new Date(a.createdAt).getTime() - hTime) < 10_000
    );
    if (hasMatchingAudit) continue;

    let category = "SUBMISSION";
    let subType = "SUBMIT_PLAN";
    let action = "UPDATE";

    if (
      h.newStatus === "REVISION_REQUIRED" ||
      h.actionLabel.includes("พิจารณา") ||
      h.actionLabel.includes("ประเมิน") ||
      h.actionLabel.includes("แก้ไข")
    ) {
      category = "REVIEW";
      subType =
        h.newStatus === "REVISION_REQUIRED" ? "RETURN_REVISION" : "REVIEW";
      action = "REVIEW";
    } else if (
      h.newStatus === "CLOSED" ||
      h.newStatus === "APPROVED" ||
      h.actionLabel.includes("มอบหมาย") ||
      h.actionLabel.includes("ปิดโครงการ")
    ) {
      category = "CONFIRM";
      subType =
        h.newStatus === "CLOSED"
          ? "CLOSE_PROJECT"
          : h.actionLabel.includes("มอบหมาย")
            ? "ASSIGN_WORKING_TEAM"
            : "APPROVE";
      action = "STAGE_CHANGE";
    } else {
      category = "SUBMISSION";
      subType = h.oldStage === null ? "SUBMIT_PLAN" : "UPLOAD";
      action = h.oldStage === null ? "CREATE" : "UPLOAD";
    }

    const detail = h.changeReason
      ? `${h.actionLabel} · ${project.projectCode} (${h.changeReason})`
      : `${h.actionLabel} · ${project.projectCode}: ${project.projectName}`;

    historyActivities.push({
      auditLogId: `history-${h.statusHistoryId}`,
      action,
      category,
      subType,
      entityType: "PROJECT",
      entityId: project.projectId,
      actorName: h.changedByUser?.fullName ?? "ระบบอัตโนมัติ",
      actorRole: h.actorRole,
      departmentName: h.changedByUser?.department?.departmentName ?? null,
      description: detail,
      createdAt: h.createdAt.toISOString(),
    });
  }

  const recentActivities = [...auditActivities, ...historyActivities]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 200);

  return {
    ...baseData,
    scoreSummary: {
      averageScore,
      evaluatedProjectCount: scores.length,
    },
    fiscalYearComparison,
    workingTeamOverview: {
      summary: {
        assignedProjectsCount: projectAssignments.length,
        pendingReviewCount: totalPendingReviews,
        completedReviewCount: totalCompletedReviews,
      },
      members,
      projects: projectAssignments,
    },
    recentActivities,
  };
}
