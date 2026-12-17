import { apiRequest } from "./api";
import type {
  AdminProjectDetail,
  AdminProjectItem,
  EligibleProjectOwner,
  WorkingTeamCandidate,
} from "../types/adminProject";

export async function fetchAdminProjects(): Promise<AdminProjectItem[]> {
  return apiRequest<AdminProjectItem[]>("/api/admin/projects");
}

export async function fetchAdminProjectDetail(
  projectId: string
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(`/api/admin/projects/${projectId}`);
}

export async function fetchEligibleProjectOwners(
  projectId: string
): Promise<EligibleProjectOwner[]> {
  return apiRequest<EligibleProjectOwner[]>(
    `/api/admin/projects/${projectId}/eligible-owners`
  );
}

export async function changeAdminProjectOwner(
  projectId: string,
  payload: { ownerId: string; reason?: string }
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(
    `/api/admin/projects/${projectId}/owner`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export async function fetchWorkingTeamCandidates(): Promise<
  WorkingTeamCandidate[]
> {
  return apiRequest<WorkingTeamCandidate[]>("/api/admin/projects/working-teams");
}

export async function assignWorkingTeam(
  projectId: string,
  payload: { workingTeamIds: string[]; note?: string }
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(
    `/api/admin/projects/${projectId}/assign-working-team`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function returnProjectRevision(
  projectId: string,
  payload: { note: string }
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(
    `/api/admin/projects/${projectId}/return-revision`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function closeAdminProject(
  projectId: string,
  payload: {
    note?: string;
    projectTypeId?: number;
    recommendedContests?: string[];
  }
): Promise<AdminProjectDetail> {
  return apiRequest<AdminProjectDetail>(
    `/api/admin/projects/${projectId}/close`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}
