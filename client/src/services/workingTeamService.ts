import type { AdminProjectDetail } from "../types/adminProject";
import { apiRequest } from "./api";

export interface WorkingTeamAssignedProjectItem {
  projectId: string;
  projectCode: string;
  projectName: string;
  planSummary: string | null;
  description: string | null;
  projectType: {
    projectTypeId: number;
    typeName: string;
  };
  department: {
    departmentId: number;
    departmentName: string;
  };
  owner: {
    userId: string;
    fullName: string;
  };
  currentStage: string;
  cycleStatus: string;
  assignedAt: string;
  updatedAt: string;
  reviewedCount: number;
  requiredCount: number;
  myReviewStatus: string;
}

export async function fetchWorkingTeamProjects(): Promise<
  WorkingTeamAssignedProjectItem[]
> {
  return apiRequest<WorkingTeamAssignedProjectItem[]>(
    "/api/working-team/projects"
  );
}

export async function fetchWorkingTeamAssignedProjects(): Promise<
  WorkingTeamAssignedProjectItem[]
> {
  return apiRequest<WorkingTeamAssignedProjectItem[]>(
    "/api/working-team/assigned"
  );
}

export async function fetchWorkingTeamProjectDetail(
  projectId: string
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(
    `/api/working-team/assigned/${projectId}`
  );
}

export async function submitWorkingTeamPlanReview(
  projectId: string,
  payload: { decision: "PASS" | "REVISION"; comment: string; file?: File | null }
): Promise<AdminProjectDetail> {
  const formData = new FormData();
  formData.append("decision", payload.decision);
  formData.append("comment", payload.comment);
  if (payload.file) {
    formData.append("file", payload.file);
  }

  return apiRequest<AdminProjectDetail>(
    `/api/working-team/assigned/${projectId}/plan-review`,
    {
      method: "POST",
      body: formData,
    }
  );
}
