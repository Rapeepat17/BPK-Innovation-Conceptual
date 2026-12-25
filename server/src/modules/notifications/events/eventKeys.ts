import type { RevisionSource } from "../types/notification.types.js";

/**
 * สร้าง Deterministic Event Key สำหรับป้องกันการสร้างและส่งอีเมลซ้ำ (Idempotency)
 * ทำงานคู่กับ @@unique([userId, eventKey]) ในตาราง notifications
 */
export const NotificationEventKeys = {
  projectSubmitted: (cycleId: string, userId: string) =>
    `PROJECT_SUBMITTED:${cycleId}:${userId}`,

  projectSubmittedConfirm: (cycleId: string, userId: string) =>
    `PROJECT_SUBMITTED_CONFIRM:${cycleId}:${userId}`,

  assignedWorkingTeam: (reviewRoundId: string, userId: string) =>
    `ASSIGNED_WORKING_TEAM:${reviewRoundId}:${userId}`,

  planApproved: (reviewRoundId: string, userId: string) =>
    `PLAN_APPROVED:${reviewRoundId}:${userId}`,

  revisionRequired: (
    source: RevisionSource,
    dedupRefId: string,
    userId: string
  ) => {
    const prefix =
      source === "ADMIN_RETURN"
        ? "ADMIN_RETURN_REVISION"
        : source === "PLAN_REVIEW"
          ? "PLAN_REVISION"
          : "STUDY_REVISION";
    return `${prefix}:${dedupRefId}:${userId}`;
  },

  studyApprovedUser: (reviewRoundId: string, userId: string) =>
    `STUDY_APPROVED:${reviewRoundId}:${userId}`,

  studyAwaitingAdminClose: (reviewRoundId: string, adminId: string) =>
    `STUDY_AWAITING_CLOSE:${reviewRoundId}:${adminId}`,

  projectClosed: (cycleId: string, userId: string) =>
    `PROJECT_CLOSED:${cycleId}:${userId}`,

  contestSubmitted: (cycleId: string, submissionRefId: string, userId: string) =>
    `CONTEST_SUBMITTED:${cycleId}:${submissionRefId}:${userId}`,

  contestResultAnnounced: (resultRefId: string, userId: string) =>
    `CONTEST_RESULT:${resultRefId}:${userId}`,

  planResubmitted: (dedupRefId: string, userId: string) =>
    `PLAN_RESUBMITTED:${dedupRefId}:${userId}`,

  doSubmitted: (reviewRoundId: string, userId: string) =>
    `DO_SUBMITTED:${reviewRoundId}:${userId}`,
};
