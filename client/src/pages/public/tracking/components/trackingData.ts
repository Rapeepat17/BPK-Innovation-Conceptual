export type PdcaStage = "PLAN" | "DO" | "STUDY" | "CLOSED";

export interface TrackingProject {
  projectCode: string;
  typeCode: string;
  projectTitle: string;
  departmentName: string;
  projectType: string;
  ownerName: string;
  currentStage: PdcaStage;
  currentStep?: number;
  submittedAt?: string | null;
  statusLabel: string;
  statusTone: "info" | "warning" | "success" | "neutral";
  updatedAt: string;
  summary: string;
  appointmentText?: string;
  pdfTitle?: string;
}

export const PDCA_STAGE_ORDER: { key: PdcaStage; label: string }[] = [
  { key: "PLAN", label: "Plan" },
  { key: "DO", label: "Do" },
  { key: "STUDY", label: "Study" },
  { key: "CLOSED", label: "Closed" },
];

export const QUICK_SEARCH_TAGS: string[] = [];
