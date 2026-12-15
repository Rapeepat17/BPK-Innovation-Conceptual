import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prisma from "../../config/prisma.js";
import { recordAuditLog } from "../../utils/auditLog.js";
import { HttpError } from "../../utils/httpError.js";
import { loadProjectDetail } from "../projects/projectDetail.service.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REVIEWS_UPLOAD_DIR = path.resolve(__dirname, "../../../uploads/reviews");

export interface WorkingTeamAssignedProjectItem {
  projectId: string;
  projectCode: string;
  projectName: string;
  planSummary: string | null;
  description: string | null;
  projectType: {
    projectTypeId: number;
    typeName: string;
  };
  department: {
    departmentId: number;
    departmentName: string;
  };
  owner: {
    userId: string;
    fullName: string;
  };
  currentStage: string;
  cycleStatus: string;
  assignedAt: string;
  updatedAt: string;
  reviewedCount: number;
  requiredCount: number;
  myReviewStatus: string;
}

async function queryWorkingTeamProjects(
  workingTeamUserId: string,
  onlyActionable: boolean
): Promise<WorkingTeamAssignedProjectItem[]> {
  const assignments = await prisma.cycleWorkingTeam.findMany({
    where: {
      userId: workingTeamUserId,
      isActive: true,
      cycle: {
        project: { isActive: true },
        ...(onlyActionable
          ? {
              currentStage: { in: ["PLAN", "STUDY"] },
              cycleStatus: { in: ["PENDING_REVIEW", "IN_PROGRESS"] },
            }
          : {}),
      },
    },
    orderBy: { assignedAt: "desc" },
    select: {
      assignedAt: true,
      cycle: {
        select: {
          currentStage: true,
          cycleStatus: true,
          planSummary: true,
          updatedAt: true,
          project: {
            select: {
              projectId: true,
              projectCode: true,
              projectName: true,
              description: true,
              projectType: {
                select: { projectTypeId: true, typeName: true },
              },
              department: {
                select: { departmentId: true, departmentName: true },
              },
              owner: {
                select: { userId: true, fullName: true },
              },
            },
          },
          reviewRounds: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              reviewedCount: true,
              requiredCount: true,
              reviews: {
                where: { reviewerId: workingTeamUserId },
                take: 1,
                select: { reviewStatus: true },
              },
            },
          },
        },
      },
    },
  });

  return assignments.map(({ assignedAt, cycle }) => {
    const latestRound = cycle.reviewRounds[0];
    const myReview = latestRound?.reviews[0];
    return {
      projectId: cycle.project.projectId,
      projectCode: cycle.project.projectCode,
      projectName: cycle.project.projectName,
      planSummary: cycle.planSummary,
      description: cycle.project.description,
      projectType: cycle.project.projectType,
      department: cycle.project.department,
      owner: cycle.project.owner,
      currentStage: cycle.currentStage,
      cycleStatus: cycle.cycleStatus,
      assignedAt: assignedAt.toISOString(),
      updatedAt: cycle.updatedAt.toISOString(),
      reviewedCount: latestRound?.reviewedCount ?? 0,
      requiredCount: latestRound?.requiredCount ?? 0,
      myReviewStatus: myReview?.reviewStatus ?? "PENDING",
    };
  });
}

export async function listAssignedProjects(
  workingTeamUserId: string
): Promise<WorkingTeamAssignedProjectItem[]> {
  return queryWorkingTeamProjects(workingTeamUserId, true);
}

export async function listManagedProjects(
  workingTeamUserId: string
): Promise<WorkingTeamAssignedProjectItem[]> {
  return queryWorkingTeamProjects(workingTeamUserId, false);
}

export async function getAssignedProjectDetail(
  projectId: string,
  workingTeamUserId: string
) {
  return loadProjectDetail(projectId, {
    scopeWhere: {
      isActive: true,
      cycles: {
        some: {
          workingTeams: {
            some: {
              userId: workingTeamUserId,
              isActive: true,
            },
          },
        },
      },
    },
  });
}

export interface SubmitPlanReviewInput {
  projectId: string;
  reviewerId: string;
  decision: "PASS" | "REVISION";
  comment: string;
  file?: Express.Multer.File;
}

export async function submitPlanReview(input: SubmitPlanReviewInput) {
  const trimmedComment = (input.comment ?? "").trim();
  if (!trimmedComment) {
    throw new HttpError(400, "กรุณากรอกความเห็น / ข้อเสนอแนะเชิงพัฒนา");
  }

  if (input.decision !== "PASS" && input.decision !== "REVISION") {
    throw new HttpError(400, "ผลการพิจารณาไม่ถูกต้อง");
  }

  let savedFileMeta: {
    originalName: string;
    storedFileName: string;
    storageKey: string;
    storageUrl: string;
    mimeType: string;
    size: number;
    checksumSha256: string;
  } | null = null;

  if (input.file) {
    const ext = path.extname(input.file.originalname).toLowerCase();
    if (ext !== ".pdf") {
      throw new HttpError(400, "รองรับเฉพาะไฟล์แนบ .pdf เท่านั้น");
    }
    fs.mkdirSync(REVIEWS_UPLOAD_DIR, { recursive: true });
    const storedFileName = `${Date.now()}-${crypto.randomUUID()}.pdf`;
    const absPath = path.join(REVIEWS_UPLOAD_DIR, storedFileName);
    await fs.promises.writeFile(absPath, input.file.buffer);

    savedFileMeta = {
      originalName: input.file.originalname.slice(0, 255),
      storedFileName,
      storageKey: `reviews/${storedFileName}`,
      storageUrl: `/uploads/reviews/${storedFileName}`,
      mimeType: input.file.mimetype || "application/pdf",
      size: input.file.size,
      checksumSha256: crypto
        .createHash("sha256")
        .update(input.file.buffer)
        .digest("hex"),
    };
  }

  await prisma.$transaction(async (tx) => {
    const project = await tx.project.findFirst({
      where: { projectId: input.projectId, isActive: true },
      select: {
        projectId: true,
        projectCode: true,
        projectName: true,
        ownerId: true,
        cycles: {
          orderBy: { cycleNumber: "desc" },
          take: 1,
          select: {
            cycleId: true,
            currentStage: true,
            cycleStatus: true,
            workingTeams: {
              where: { isActive: true },
              select: { userId: true },
            },
            reviewRounds: {
              where: { reviewStage: "PLAN" },
              orderBy: { roundNumber: "desc" },
              take: 1,
              select: {
                reviewRoundId: true,
                requiredCount: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
    }

    const cycle = project.cycles[0];
    if (!cycle) {
      throw new HttpError(400, "ไม่พบรอบการดำเนินงานของโครงการ");
    }
    if (cycle.currentStage !== "PLAN") {
      throw new HttpError(400, "โครงการนี้ไม่ได้อยู่ในขั้นตอน PLAN");
    }
    if (cycle.cycleStatus === "CLOSED" || cycle.cycleStatus === "ARCHIVED") {
      throw new HttpError(400, "โครงการนี้ถูกปิดไปแล้ว");
    }

    const isAssigned = cycle.workingTeams.some(
      (wt) => wt.userId === input.reviewerId
    );
    if (!isAssigned) {
      throw new HttpError(403, "คุณไม่ได้รับมอบหมายให้ตรวจโครงการนี้");
    }

    const reviewer = await tx.user.findUnique({
      where: { userId: input.reviewerId },
      select: { fullName: true },
    });
    const reviewerName = reviewer?.fullName || "Working Team";

    const round = cycle.reviewRounds[0];
    if (!round) {
      throw new HttpError(400, "ไม่พบรอบการตรวจแผนงานของโครงการ");
    }

    const existingReview = await tx.review.findUnique({
      where: {
        reviewRoundId_reviewerId: {
          reviewRoundId: round.reviewRoundId,
          reviewerId: input.reviewerId,
        },
      },
      select: { reviewId: true },
    });

    const review = existingReview
      ? await tx.review.update({
          where: { reviewId: existingReview.reviewId },
          data: {
            reviewStatus: "COMPLETED",
            decision: input.decision,
            overallComment: trimmedComment,
            reviewedAt: new Date(),
          },
        })
      : await tx.review.create({
          data: {
            reviewRoundId: round.reviewRoundId,
            reviewerId: input.reviewerId,
            reviewerRole: "WORKING_TEAM",
            reviewStatus: "COMPLETED",
            decision: input.decision,
            overallComment: trimmedComment,
            startedAt: new Date(),
            reviewedAt: new Date(),
          },
        });

    await tx.reviewComment.create({
      data: {
        reviewId: review.reviewId,
        userId: input.reviewerId,
        targetType: "GENERAL",
        commentText: trimmedComment,
      },
    });

    if (savedFileMeta) {
      await tx.reviewAttachment.create({
        data: {
          reviewId: review.reviewId,
          uploadedBy: input.reviewerId,
          fileName: savedFileMeta.originalName,
          storedFileName: savedFileMeta.storedFileName,
          storageProvider: "LOCAL",
          storageContainer: "reviews",
          storageKey: savedFileMeta.storageKey,
          storageUrl: savedFileMeta.storageUrl,
          fileType: "PDF",
          mimeType: savedFileMeta.mimeType,
          fileSize: BigInt(savedFileMeta.size),
          checksumSha256: savedFileMeta.checksumSha256,
        },
      });
    }

    const allReviews = await tx.review.findMany({
      where: { reviewRoundId: round.reviewRoundId },
      select: { reviewStatus: true, decision: true },
    });
    const completedCount = allReviews.filter(
      (r) => r.reviewStatus === "COMPLETED"
    ).length;
    const hasRevision = allReviews.some(
      (r) => r.reviewStatus === "COMPLETED" && r.decision === "REVISION"
    );
    const requiredCount = Math.max(
      round.requiredCount,
      cycle.workingTeams.length
    );
    const allReviewed = completedCount >= requiredCount;

    if (!allReviewed) {
      await tx.reviewRound.update({
        where: { reviewRoundId: round.reviewRoundId },
        data: {
          reviewedCount: completedCount,
          status: "IN_PROGRESS",
        },
      });

      await tx.projectCycle.update({
        where: { cycleId: cycle.cycleId },
        data: { cycleStatus: "IN_PROGRESS" },
      });

      await tx.statusHistory.create({
        data: {
          cycleId: cycle.cycleId,
          changedBy: input.reviewerId,
          actorRole: "WORKING_TEAM",
          oldStage: cycle.currentStage,
          newStage: "PLAN",
          oldStatus: cycle.cycleStatus,
          newStatus: "IN_PROGRESS",
          actionLabel:
            input.decision === "PASS"
              ? `Working Team อนุมัติแผนงาน (${completedCount}/${requiredCount})`
              : `Working Team ให้ข้อเสนอแนะส่งกลับแก้ไข (${completedCount}/${requiredCount})`,
          changeReason: trimmedComment,
        },
      });

      await recordAuditLog(
        {
          userId: input.reviewerId,
          action: "REVIEW",
          category: "REVIEW",
          subType: "PLAN_REVIEW_PARTIAL",
          entityType: "PROJECT",
          entityId: project.projectId,
          actorName: reviewerName,
          actorRole: "WORKING_TEAM",
          description: `พิจารณาแผนงานโครงการ ${project.projectCode} (${completedCount}/${requiredCount}): ${trimmedComment}`,
        },
        tx
      );
    } else if (hasRevision) {
      await tx.reviewRound.update({
        where: { reviewRoundId: round.reviewRoundId },
        data: {
          reviewedCount: completedCount,
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });

      await tx.projectCycle.update({
        where: { cycleId: cycle.cycleId },
        data: { cycleStatus: "REVISION_REQUIRED" },
      });

      await tx.statusHistory.create({
        data: {
          cycleId: cycle.cycleId,
          changedBy: input.reviewerId,
          actorRole: "WORKING_TEAM",
          oldStage: cycle.currentStage,
          newStage: "PLAN",
          oldStatus: cycle.cycleStatus,
          newStatus: "REVISION_REQUIRED",
          actionLabel: "Working Team พิจารณาครบทุกคน · ส่งกลับแก้ไขแผนงาน",
          changeReason: trimmedComment,
        },
      });

      await tx.notification.create({
        data: {
          userId: project.ownerId,
          cycleId: cycle.cycleId,
          eventKey: `PLAN_REVISION:${round.reviewRoundId}:${Date.now()}`,
          eventType: "REVISION_REQUIRED",
          recipientRole: "USER",
          subject: `ส่งกลับแก้ไขแผนงาน: ${project.projectCode}`,
          message: `คณะทำงานพิจารณาแผนงานโครงการ "${project.projectName}" (${project.projectCode}) ครบทุกคนแล้ว กรุณาตรวจสอบข้อเสนอแนะและส่งเอกสารแก้ไข`,
        },
      });

      await recordAuditLog(
        {
          userId: input.reviewerId,
          action: "REVIEW",
          category: "REVIEW",
          subType: "RETURN_REVISION",
          entityType: "PROJECT",
          entityId: project.projectId,
          actorName: reviewerName,
          actorRole: "WORKING_TEAM",
          description: `ส่งกลับแก้ไขแผนงานโครงการ ${project.projectCode} (ตรวจครบ ${completedCount}/${requiredCount})`,
        },
        tx
      );
    } else {
      await tx.reviewRound.update({
        where: { reviewRoundId: round.reviewRoundId },
        data: {
          reviewedCount: completedCount,
          status: "COMPLETED",
          completedAt: new Date(),
        },
      });

      await tx.projectCycle.update({
        where: { cycleId: cycle.cycleId },
        data: { currentStage: "DO", cycleStatus: "IN_PROGRESS" },
      });

      await tx.statusHistory.create({
        data: {
          cycleId: cycle.cycleId,
          changedBy: input.reviewerId,
          actorRole: "WORKING_TEAM",
          oldStage: cycle.currentStage,
          newStage: "DO",
          oldStatus: cycle.cycleStatus,
          newStatus: "IN_PROGRESS",
          actionLabel: "Working Team อนุมัติแผนงานครบทุกคน · เข้าสู่ขั้นตอน DO",
          changeReason: trimmedComment,
        },
      });

      await tx.notification.create({
        data: {
          userId: project.ownerId,
          cycleId: cycle.cycleId,
          eventKey: `PLAN_APPROVED:${round.reviewRoundId}`,
          eventType: "PLAN_APPROVED",
          recipientRole: "USER",
          subject: `แผนงานผ่านการพิจารณา: ${project.projectCode}`,
          message: `แผนงานโครงการ "${project.projectName}" (${project.projectCode}) ผ่านการพิจารณาจากคณะทำงานครบทุกคนแล้ว เข้าสู่ขั้นตอน DO`,
        },
      });

      await recordAuditLog(
        {
          userId: input.reviewerId,
          action: "STAGE_CHANGE",
          category: "CONFIRM",
          subType: "APPROVE_PLAN",
          entityType: "PROJECT",
          entityId: project.projectId,
          actorName: reviewerName,
          actorRole: "WORKING_TEAM",
          description: `อนุมัติแผนงานโครงการ ${project.projectCode} ครบทุกคน (${completedCount}/${requiredCount})`,
        },
        tx
      );
    }
  });

  return getAssignedProjectDetail(input.projectId, input.reviewerId);
}
