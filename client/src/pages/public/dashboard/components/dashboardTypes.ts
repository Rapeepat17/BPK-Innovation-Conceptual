export interface PublicDashboardSummary {
  totalProjects: number;
  inProgressCount: number;
  pendingReviewCount: number;
  revisionRequiredCount: number;
  closedCount: number;
  closureRate: number;
}

export interface YearOverYearSummary {
  previousFiscalYear: number;
  hasPreviousYearData: boolean;
  totalDelta: number;
  inProgressDelta: number;
  pendingReviewDelta: number;
  closedDelta: number;
  totalGrowthPercent: number | null;
}

export interface ProgramLevelBreakdownItem {
  levelCode: string;
  levelLabel: string;
  passesTwoThirdsRule: boolean;
  count: number;
  percentage: number;
}

export interface ContestSummary {
  eligibleCount: number;
  willSubmitCount: number;
  programLevels: ProgramLevelBreakdownItem[];
}

export interface StageBreakdownItem {
  stage: "PLAN" | "DO" | "STUDY" | "CLOSED";
  count: number;
}

export interface MonthlyTrendItem {
  monthKey: string;
  label: string;
  count: number;
}

export interface DepartmentBreakdownItem {
  departmentId: number;
  departmentCode: string;
  departmentName: string;
  count: number;
  percentage: number;
}

export interface ProjectTypeBreakdownItem {
  projectTypeId: number;
  typeCode: string;
  typeName: string;
  count: number;
  percentage: number;
}

export interface PublicDashboardData {
  selectedFiscalYear: number;
  availableFiscalYears: number[];
  summary: PublicDashboardSummary;
  yoy: YearOverYearSummary;
  contestSummary: ContestSummary;
  stageBreakdown: StageBreakdownItem[];
  monthlyTrend: MonthlyTrendItem[];
  departmentBreakdown: DepartmentBreakdownItem[];
  projectTypeBreakdown: ProjectTypeBreakdownItem[];
}
