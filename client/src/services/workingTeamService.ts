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
  workingTeamCount?: number;
  myReviewStatus: string;
}

export interface WorkingTeamReviewHistoryItem {
  reviewId: string;
  reviewStage: string;
  roundNumber: number;
  versionLabel: string;
  decision: string | null;
  overallComment: string | null;
  totalScore: number | null;
  maxTotalScore: number | null;
  reviewedAt: string | null;
  projectId: string;
  projectCode: string;
  projectName: string;
  projectTypeName: string;
  departmentName: string;
  ownerName: string;
  currentStage: string;
  cycleStatus: string;
  attachments: Array<{
    attachmentId: string;
    fileName: string;
    storageUrl: string | null;
    fileType: string;
    fileSize: number;
  }>;
}

export async function fetchWorkingTeamProjects(): Promise<
  WorkingTeamAssignedProjectItem[]
> {
  return apiRequest<WorkingTeamAssignedProjectItem[]>(
    "/api/working-team/projects"
  );
}

export async function fetchWorkingTeamReviewHistory(): Promise<
  WorkingTeamReviewHistoryItem[]
> {
  return apiRequest<WorkingTeamReviewHistoryItem[]>(
    "/api/working-team/history"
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

export interface StudyEvaluationCriterion {
  criterionId: number;
  criterionCode: string;
  criterionName: string;
  description: string | null;
  maxScore: number;
  scoreType: "NUMERIC" | "RATING";
  ratingOptions: unknown;
  sortOrder: number;
  subCriteria?: StudyEvaluationCriterion[];
}

export interface StudyProgramLevel {
  levelId: number;
  levelCode: string;
  levelLabel: string;
  passesTwoThirdsRule: boolean;
}

export interface StudyProjectType {
  projectTypeId: number;
  typeCode: string;
  typeName: string;
}

export interface StudyEvaluationSetup {
  criteria: StudyEvaluationCriterion[];
  programLevels: StudyProgramLevel[];
  projectTypes: StudyProjectType[];
}

export interface StudyPageCommentPayload {
  targetType: "PAGE" | "SLIDE";
  targetNumber: string;
  commentText: string;
}

export interface StudyScorePayload {
  criterionId: number;
  score?: number;
  ratingLabel?: string;
}

export async function fetchWorkingTeamEvaluationSetup(): Promise<StudyEvaluationSetup> {
  return apiRequest<StudyEvaluationSetup>("/api/working-team/evaluation-setup");
}

export async function submitWorkingTeamStudyReview(
  projectId: string,
  payload: {
    decision: "PASS" | "REVISION";
    comment?: string;
    pageComments?: StudyPageCommentPayload[];
    scores?: StudyScorePayload[];
    assessedLevel?: string;
    assessedProjectTypeId?: number;
    files?: File[];
  }
): Promise<AdminProjectDetail> {
  const formData = new FormData();
  formData.append("decision", payload.decision);
  if (payload.comment?.trim()) {
    formData.append("comment", payload.comment.trim());
  }
  if (payload.pageComments && payload.pageComments.length > 0) {
    formData.append("pageComments", JSON.stringify(payload.pageComments));
  }
  if (payload.scores && payload.scores.length > 0) {
    formData.append("scores", JSON.stringify(payload.scores));
  }
  if (payload.assessedLevel) {
    formData.append("assessedLevel", payload.assessedLevel);
  }
  if (payload.assessedProjectTypeId) {
    formData.append(
      "assessedProjectTypeId",
      String(payload.assessedProjectTypeId)
    );
  }
  if (payload.files && payload.files.length > 0) {
    for (const file of payload.files) {
      formData.append("files", file);
    }
  }

  return apiRequest<AdminProjectDetail>(
    `/api/working-team/assigned/${projectId}/study-review`,
    {
      method: "POST",
      body: formData,
    }
  );
}
