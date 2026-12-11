export interface ProjectTypeSummary {
  projectTypeId: number;
  typeCode: string;
  typeName: string;
  description?: string | null;
}

export interface ProjectMemberDraft {
  id: string;
  memberName: string;
  memberEmployeeId: string;
  memberPosition: string;
  memberDepartment: string;
}

export interface AiConsistencyReview {
  isConsistent: boolean;
  consistencyScore: number;
  summaryFeedback: string;
  inconsistencies: string[];
  missingFields: string[];
  recommendations: string[];
}

export interface AiStatusResponse {
  configured: boolean;
  provider: string;
  model: string;
}

export interface ExtractedAbstractResponse {
  projectName: string;
  projectTypeName: string | null;
  departmentName: string | null;
  objectives: string;
  expectedOutcomes: string;
  planSummary: string;
  members: Array<{
    memberName: string;
    memberEmployeeId: string;
    memberPosition: string;
    memberDepartment: string;
  }>;
  aiReview: AiConsistencyReview;
  modelName: string;
  extractionSource: "LLM" | "RULE_FALLBACK";
  durationMs: number;
  fileName: string;
  fileSize: number;
}

export interface ConsistencyAnalyzePayload {
  projectName: string;
  projectTypeName?: string;
  departmentName?: string;
  objectives: string;
  expectedOutcomes: string;
  planSummary?: string;
}

export interface ConsistencyAnalyzeResponse {
  aiReview: AiConsistencyReview;
  modelName: string;
  extractionSource: "LLM" | "RULE_FALLBACK";
  durationMs: number;
}

export interface SubmitProjectPayload {
  file: File;
  projectName: string;
  projectTypeId?: number;
  departmentId: number;
  contactPhone: string;
  objectives: string;
  expectedOutcomes: string;
  planSummary: string;
  abstractText?: string;
  aiConfirmed: boolean;
  members: Array<{
    memberName: string;
    memberEmployeeId: string;
    memberPosition: string;
    memberDepartment: string;
  }>;
  aiMeta?: {
    modelName?: string;
    extractionSource?: "LLM" | "RULE_FALLBACK";
    durationMs?: number;
    aiReview?: AiConsistencyReview;
  };
}

export interface SubmitProjectResponse {
  projectId: string;
  projectCode: string;
  projectName: string;
  cycleId: string;
  currentStage: string;
  cycleStatus: string;
  fiscalYear: number;
  fileUrl: string;
  fileName: string;
}

export interface MyProjectItem {
  projectId: string;
  projectCode: string;
  projectName: string;
  createdAt: string;
  projectType: {
    projectTypeId: number;
    typeName: string;
  };
  department: {
    departmentId: number;
    departmentName: string;
  };
  latestCycle: {
    cycleId: string;
    cycleNumber: number;
    currentStage: string;
    cycleStatus: string;
    fiscalYear: number;
    planSummary: string | null;
    updatedAt: string;
  } | null;
}
