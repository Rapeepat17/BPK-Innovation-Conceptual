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
  continueProjectId?: string;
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
  isOwner?: boolean;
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
    contestEligible?: boolean;
    contestDecision?: string;
    recommendedContests?: string[];
    startedAt?: string | null;
    closedAt?: string | null;
    updatedAt: string;
    finalProgramLevel?: {
      levelCode: string;
      levelLabel: string;
      passesTwoThirdsRule: boolean;
    } | null;
    averageTotalScore?: number | null;
    maxTotalScore?: number | null;
    workingTeamCount?: number;
  } | null;
}

export interface ProjectDetailMember {
  projectMemberId: string;
  memberEmployeeId: string | null;
  memberName: string;
  memberPosition: string | null;
  memberDepartment: string | null;
  isLeader: boolean;
  sortOrder: number;
}

export interface ProjectDetailWorkingTeam {
  cycleWorkingTeamId: string;
  assignedAt: string;
  user: {
    userId: string;
    fullName: string;
    email: string;
    phone: string | null;
    position: string | null;
    department: { departmentName: string };
  };
}

export interface ProjectDetailFileVersion {
  versionId: string;
  versionNumber: string;
  versionLabel: string;
  fileName: string;
  storageUrl: string | null;
  fileType: string;
  fileSize: number;
  isLatest: boolean;
  uploadedAt: string;
}

export interface ProjectDetailFile {
  fileId: string;
  fileStage: string;
  documentName: string;
  description: string | null;
  createdAt: string;
  versions: ProjectDetailFileVersion[];
}

export interface ProjectDetailReviewRound {
  reviewRoundId: string;
  reviewStage: string;
  roundNumber: number;
  versionLabel: string;
  status: string;
  averageTotalScore: number | null;
  maxTotalScore: number | null;
  completedAt: string | null;
  reviews: Array<{
    reviewId: string;
    reviewerId?: string;
    reviewerRole: string;
    decision: string | null;
    assessedLevel?: string | null;
    assessedProjectTypeId?: number | null;
    totalScore: number | null;
    maxTotalScore: number | null;
    overallComment: string | null;
    reviewedAt: string | null;
    reviewer: {
      userId?: string;
      fullName: string;
      position: string | null;
    };
    assessedLevelConfig?: {
      levelCode: string;
      levelLabel: string;
    } | null;
    assessedProjectTypeConfig?: {
      projectTypeId: number;
      typeName: string;
    } | null;
    scores?: Array<{
      scoreId: string;
      criterionId: number;
      score: number | null;
      ratingLabel: string | null;
      criterionTitleSnapshot: string;
      maxScoreSnapshot: number;
    }>;
    comments: Array<{
      commentId: string;
      targetType: string;
      targetNumber: string | null;
      commentText: string;
      createdAt: string;
    }>;
    attachments?: Array<{
      attachmentId: string;
      fileName: string;
      storageUrl: string | null;
      fileType: string;
      fileSize: number;
      uploadedAt: string;
    }>;
  }>;
}

export interface ProjectDetailStatusHistory {
  statusHistoryId: string;
  actorRole: string;
  oldStage: string | null;
  newStage: string;
  oldStatus: string | null;
  newStatus: string;
  actionLabel: string;
  changeReason: string | null;
  createdAt: string;
  changedByUser: { fullName: string } | null;
}

export interface MyProjectDetail {
  projectId: string;
  isOwner?: boolean;
  projectCode: string;
  projectName: string;
  description: string | null;
  objectives: string | null;
  expectedOutcomes: string | null;
  contactPhone: string | null;
  createdAt: string;
  updatedAt: string;
  projectType: {
    projectTypeId: number;
    typeCode: string;
    typeName: string;
  };
  department: {
    departmentId: number;
    departmentName: string;
  };
  owner: {
    userId: string;
    fullName: string;
    email: string;
    phone: string | null;
    employeeId: string;
  };
  members: ProjectDetailMember[];
  latestCycle: {
    cycleId: string;
    cycleNumber: number;
    currentStage: string;
    cycleStatus: string;
    fiscalYear: number;
    planSummary: string | null;
    abstractText: string | null;
    aiConfirmedAt: string | null;
    recommendedContests?: string[];
    startedAt: string | null;
    closedAt: string | null;
    createdAt: string;
    updatedAt: string;
    workingTeams: ProjectDetailWorkingTeam[];
    files: ProjectDetailFile[];
    reviewRounds: ProjectDetailReviewRound[];
    activeReviewRound?: ProjectDetailReviewRound | null;
    statusHistories: ProjectDetailStatusHistory[];
    latestAiJob: {
      aiJobId: string;
      resultSummary: string | null;
      extractedData: AiConsistencyReview | null;
      modelName: string | null;
      extractionSource: string;
      completedAt: string | null;
    } | null;
  } | null;
}
