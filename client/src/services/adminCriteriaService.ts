import { apiRequest } from "./api";

export type CriterionScoreType = "NUMERIC" | "RATING";

export interface RatingOption {
  label: string;
  score: number;
}

export interface CriterionItem {
  criterionId?: number;
  criterionCode: string;
  criterionName: string;
  description: string | null;
  maxScore: number;
  scoreType: CriterionScoreType;
  ratingOptions?: RatingOption[] | null;
  sortOrder: number;
}

export interface CriterionSection {
  criterionId?: number;
  criterionCode: string;
  criterionName: string;
  description: string | null;
  maxScore: number;
  scoreType: CriterionScoreType;
  sortOrder: number;
  items: CriterionItem[];
}

export async function fetchAdminCriteria(): Promise<CriterionSection[]> {
  return apiRequest<CriterionSection[]>("/api/admin/criteria");
}

export async function saveAdminCriteria(
  sections: CriterionSection[]
): Promise<CriterionSection[]> {
  return apiRequest<CriterionSection[]>("/api/admin/criteria", {
    method: "PUT",
    body: JSON.stringify({ sections }),
  });
}

export async function resetAdminCriteria(): Promise<CriterionSection[]> {
  return apiRequest<CriterionSection[]>("/api/admin/criteria/reset", {
    method: "POST",
  });
}
