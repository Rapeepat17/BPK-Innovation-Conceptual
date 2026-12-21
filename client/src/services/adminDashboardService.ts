import { apiRequest } from "./api";
import type { PublicDashboardData } from "../pages/public/dashboard/components/dashboardTypes";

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

export async function fetchAdminDashboard(
  fiscalYear?: number,
  signal?: AbortSignal
): Promise<AdminDashboardData> {
  const query = fiscalYear ? `?fiscalYear=${fiscalYear}` : "";
  return apiRequest<AdminDashboardData>(`/api/admin/dashboard${query}`, {
    signal,
  });
}
