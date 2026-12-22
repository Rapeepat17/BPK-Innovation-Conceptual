import { apiRequest } from "./api";
import type {
  AiStatusResponse,
  ConsistencyAnalyzePayload,
  ConsistencyAnalyzeResponse,
  ExtractedAbstractResponse,
  MyProjectDetail,
  MyProjectItem,
  ProjectTypeSummary,
  SubmitProjectPayload,
  SubmitProjectResponse,
} from "../types/userProject";

export async function fetchProjectTypes(): Promise<ProjectTypeSummary[]> {
  return apiRequest<ProjectTypeSummary[]>("/api/project-types");
}

export async function fetchAiStatus(): Promise<AiStatusResponse> {
  return apiRequest<AiStatusResponse>("/api/user/projects/ai-status");
}

export async function extractAbstractWithAi(
  file: File
): Promise<ExtractedAbstractResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return apiRequest<ExtractedAbstractResponse>(
    "/api/user/projects/extract-abstract",
    {
      method: "POST",
      body: formData,
    }
  );
}

export async function analyzeProjectConsistency(
  payload: ConsistencyAnalyzePayload
): Promise<ConsistencyAnalyzeResponse> {
  return apiRequest<ConsistencyAnalyzeResponse>(
    "/api/user/projects/analyze-consistency",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function submitUserProject(
  payload: SubmitProjectPayload
): Promise<SubmitProjectResponse> {
  const formData = new FormData();
  formData.append("file", payload.file);
  if (payload.continueProjectId) {
    formData.append("continueProjectId", payload.continueProjectId);
  }
  formData.append("projectName", payload.projectName);
  if (payload.projectTypeId) {
    formData.append("projectTypeId", String(payload.projectTypeId));
  }
  formData.append("departmentId", String(payload.departmentId));
  formData.append("contactPhone", payload.contactPhone);
  formData.append("objectives", payload.objectives);
  formData.append("expectedOutcomes", payload.expectedOutcomes);
  formData.append("planSummary", payload.planSummary);
  if (payload.abstractText) {
    formData.append("abstractText", payload.abstractText);
  }
  formData.append("aiConfirmed", String(payload.aiConfirmed));
  formData.append("members", JSON.stringify(payload.members));
  if (payload.aiMeta) {
    formData.append("aiMeta", JSON.stringify(payload.aiMeta));
  }

  return apiRequest<SubmitProjectResponse>("/api/user/projects", {
    method: "POST",
    body: formData,
  });
}

export async function fetchMyProjects(): Promise<MyProjectItem[]> {
  return apiRequest<MyProjectItem[]>("/api/user/projects");
}

export async function fetchMyProjectDetail(
  projectId: string
): Promise<MyProjectDetail> {
  return apiRequest<MyProjectDetail>(`/api/user/projects/${projectId}`);
}

export async function submitMyProjectDoStage(
  projectId: string,
  payload: { files: File[]; note?: string }
): Promise<MyProjectDetail> {
  const formData = new FormData();
  for (const file of payload.files) {
    formData.append("files", file);
  }
  if (payload.note?.trim()) {
    formData.append("note", payload.note.trim());
  }

  return apiRequest<MyProjectDetail>(
    `/api/user/projects/${encodeURIComponent(projectId)}/submit-do`,
    {
      method: "POST",
      body: formData,
    }
  );
}

export async function resubmitMyProjectPlan(
  projectId: string,
  payload: { file: File; note?: string }
): Promise<MyProjectDetail> {
  const formData = new FormData();
  formData.append("file", payload.file);
  if (payload.note?.trim()) {
    formData.append("note", payload.note.trim());
  }

  return apiRequest<MyProjectDetail>(
    `/api/user/projects/${encodeURIComponent(projectId)}/resubmit-plan`,
    {
      method: "POST",
      body: formData,
    }
  );
}
