import type {
  AiConsistencyReview,
  ProjectDetailFile,
  ProjectDetailMember,
  ProjectDetailReviewRound,
  ProjectDetailStatusHistory,
  ProjectDetailWorkingTeam,
} from "./userProject";

export type AdminProjectStage = "PLAN" | "DO" | "STUDY" | "CLOSED";

export type AdminCycleStatus =
  | "DRAFT"
  | "IN_PROGRESS"
  | "PENDING_REVIEW"
  | "REVISION_REQUIRED"
  | "APPROVED"
  | "CLOSED"
  | "ARCHIVED";

export interface AdminProjectCycle {
  cycleId: string;
  cycleNumber: number;
  currentStage: AdminProjectStage;
  cycleStatus: AdminCycleStatus;
  fiscalYear: number;
  planSummary: string | null;
  contestEligible: boolean;
  startedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  workingTeamCount: number;
  statusHistoryCount?: number;
  latestHistory?: {
    actionLabel: string;
    actorName: string;
    createdAt: string;
  } | null;
  averageTotalScore: number | null;
  maxTotalScore: number | null;
  finalProgramLevel: {
    levelCode: string;
    levelLabel: string;
    passesTwoThirdsRule: boolean;
  } | null;
}

export interface AdminProjectOwner {
  userId: string;
  fullName: string;
  employeeId: string;
}

export interface AdminProjectItem {
  projectId: string;
  projectCode: string;
  projectName: string;
  createdAt: string;
  updatedAt: string;
  projectType: {
    projectTypeId: number;
    typeName: string;
  };
  department: {
    departmentId: number;
    departmentName: string;
  };
  owner: AdminProjectOwner;
  memberCount?: number;
  latestCycle: AdminProjectCycle | null;
}

export interface AdminProjectDetail {
  projectId: string;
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
  latestCycle: AdminProjectDetailCycle | null;
}

export interface AdminProjectDetailCycle {
  cycleId: string;
  cycleNumber: number;
  currentStage: AdminProjectStage;
  cycleStatus: AdminCycleStatus;
  fiscalYear: number;
  planSummary: string | null;
  abstractText: string | null;
  aiConfirmedAt: string | null;
  contestEligible: boolean;
  contestDecision: "PENDING" | "WILL_SUBMIT" | "WILL_NOT_SUBMIT";
  recommendedContests?: string[];
  startedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  finalProgramLevel: {
    levelCode: string;
    levelLabel: string;
    passesTwoThirdsRule: boolean;
  } | null;
  approvedReviewRound: {
    averageTotalScore: number | null;
    maxTotalScore: number | null;
  } | null;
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
}

export interface EligibleProjectOwner {
  userId: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string | null;
  position: string | null;
  department: {
    departmentName: string;
  };
}

export interface WorkingTeamCandidate {
  userId: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string | null;
  position: string | null;
  specialty: string | null;
  department: {
    departmentName: string;
  };
}
