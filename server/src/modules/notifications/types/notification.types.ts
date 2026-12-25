import type {
  DeliveryStatus,
  TemplateVariant,
  UserRole,
} from "../../../generated/prisma/index.js";

/**
 * 8 ประเภทการแจ้งเตือนหลัก + เหตุการณ์ต่อเนื่องใน Workflow PDCA จริง
 */
export type NotificationEventType =
  | "PROJECT_SUBMITTED" // 1. มีการส่งโครงการใหม่ -> ADMIN
  | "ASSIGNED_WORKING_TEAM" // 2. ADMIN มอบหมายคณะทำงาน -> WORKING_TEAM
  | "PLAN_APPROVED" // 3. ผลการตรวจสอบโครงการ (ผ่านขั้น PLAN -> DO) -> USER
  | "REVISION_REQUIRED" // 4. มีการขอให้แก้ไขเอกสาร (Admin / WT) -> USER
  | "STUDY_APPROVED" // 5. ผลการประเมินโครงการ (ขั้น STUDY) -> USER
  | "PROJECT_CLOSED" // 6. ADMIN ปิดรอบการดำเนินงาน (CLOSED) -> USER
  | "CONTEST_SUBMITTED" // 7. การส่งผลงานเข้าประกวด -> ผู้เกี่ยวข้อง
  | "CONTEST_RESULT_ANNOUNCED" // 8. ประกาศผลการประกวด -> USER
  | "PLAN_RESUBMITTED" // ต่อเนื่อง: USER ส่งแผนงานฉบับแก้ไข -> WORKING_TEAM / ADMIN
  | "DO_SUBMITTED" // ต่อเนื่อง: USER ส่งผลงานฉบับเต็มเข้า STUDY -> WORKING_TEAM
  | "STUDY_AWAITING_ADMIN_CLOSE"; // ต่อเนื่อง: STUDY ผ่านครบ รอ ADMIN ปิดโครงการ -> ADMIN

export type RevisionSource = "ADMIN_RETURN" | "PLAN_REVIEW" | "STUDY_REVIEW";

export type MailProviderMode = "graph" | "smtp" | "disabled";

export interface ResolvedRecipient {
  userId: string;
  fullName: string;
  email: string;
  role: UserRole;
  isBlockedDomain: boolean;
}

export interface ProjectEventBaseContext {
  projectId: string;
  projectCode: string;
  projectName: string;
  projectTypeName?: string | null;
  departmentName?: string | null;
  cycleId: string;
  currentStage?: string | null;
  actorName?: string | null;
  occurredAt?: Date;
}

export interface ProjectSubmittedPayload extends ProjectEventBaseContext {
  eventType: "PROJECT_SUBMITTED";
  submitterUserId?: string;
  submitterName: string;
  isContinuation?: boolean;
}

export interface AssignedWorkingTeamPayload extends ProjectEventBaseContext {
  eventType: "ASSIGNED_WORKING_TEAM";
  reviewRoundId: string;
  workingTeamUserIds: string[];
  adminName: string;
  note?: string | null;
}

export interface PlanApprovedPayload extends ProjectEventBaseContext {
  eventType: "PLAN_APPROVED";
  reviewRoundId: string;
  ownerUserId: string;
  commentSummary?: string | null;
}

export interface RevisionRequiredPayload extends ProjectEventBaseContext {
  eventType: "REVISION_REQUIRED";
  ownerUserId: string;
  revisionSource: RevisionSource;
  dedupRefId: string; // statusHistoryId หรือ reviewRoundId
  reason: string;
}

export interface StudyApprovedPayload extends ProjectEventBaseContext {
  eventType: "STUDY_APPROVED";
  reviewRoundId: string;
  ownerUserId: string;
  averageScore?: number | null;
  maxScore?: number | null;
  programLevelLabel?: string | null;
  commentSummary?: string | null;
  notifyAdminsToClose?: boolean;
}

export interface ProjectClosedPayload extends ProjectEventBaseContext {
  eventType: "PROJECT_CLOSED";
  ownerUserId: string;
  adminName: string;
  closingNote?: string | null;
  recommendedContests?: string[];
}

export interface ContestSubmittedPayload extends ProjectEventBaseContext {
  eventType: "CONTEST_SUBMITTED";
  submissionRefId: string;
  contestName: string;
  contestScope: "INTERNAL" | "EXTERNAL";
  submittedByRole: UserRole;
  ownerUserId: string;
  note?: string | null;
}

export interface ContestResultAnnouncedPayload extends ProjectEventBaseContext {
  eventType: "CONTEST_RESULT_ANNOUNCED";
  resultRefId: string;
  ownerUserId: string;
  contestName: string;
  awardTitle: string;
  awardLevel?: string | null;
  year?: number | null;
  summary?: string | null;
  includeProjectMembers?: boolean;
}

export interface PlanResubmittedPayload extends ProjectEventBaseContext {
  eventType: "PLAN_RESUBMITTED";
  versionLabel: string;
  dedupRefId: string; // reviewRoundId หรือ versionId
  workingTeamUserIds: string[];
  submitterName: string;
  note?: string | null;
}

export interface DoSubmittedPayload extends ProjectEventBaseContext {
  eventType: "DO_SUBMITTED";
  reviewRoundId: string;
  versionLabel: string;
  fileCount: number;
  workingTeamUserIds: string[];
  submitterName: string;
  note?: string | null;
}

export type NotificationDomainEvent =
  | ProjectSubmittedPayload
  | AssignedWorkingTeamPayload
  | PlanApprovedPayload
  | RevisionRequiredPayload
  | StudyApprovedPayload
  | ProjectClosedPayload
  | ContestSubmittedPayload
  | ContestResultAnnouncedPayload
  | PlanResubmittedPayload
  | DoSubmittedPayload;

export interface PreparedNotificationRecord {
  userId: string;
  recipientName: string;
  recipientEmail: string;
  recipientRole: UserRole;
  isBlockedDomain: boolean;
  cycleId: string | null;
  eventKey: string;
  eventType: NotificationEventType;
  templateVariant: TemplateVariant;
  subject: string;
  message: string;
  targetPath: string;
  templateData: StoredEmailPayloadSnapshot;
}

export interface StoredEmailPayloadSnapshot {
  templateVariant: TemplateVariant;
  badgeLabel: string;
  recipientName: string;
  headline: string;
  projectName: string;
  projectCode: string;
  projectTypeName?: string | null;
  departmentName?: string | null;
  eventLabel: string;
  stageLabel?: string | null;
  actorName?: string | null;
  detailTitle?: string | null;
  detailMessage?: string | null;
  highlights?: Array<{ label: string; value: string }>;
  occurredAtIso: string;
  targetPath: string;
  ctaLabel: string;
}

export interface DeliveryResultSummary {
  deliveryId: string;
  notificationId: string;
  status: DeliveryStatus;
  provider: string;
  providerMessageId?: string | null;
  errorMessage?: string | null;
}
