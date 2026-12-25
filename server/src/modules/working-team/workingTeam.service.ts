import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prisma from "../../config/prisma.js";
import { recordAuditLog } from "../../utils/auditLog.js";
import { HttpError } from "../../utils/httpError.js";
import { loadProjectDetail } from "../projects/projectDetail.service.js";
import {
  dispatchDeliveriesInBackground,
  persistNotificationsInTx,
} from "../notifications/index.js";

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
  workingTeamCount: number;
  myReviewStatus: string;
}

async function queryWorkingTeamProjects(
  workingTeamUserId: string,
  onlyActionable: boolean,
  pagination?: { enabled: boolean; skip: number; limit: number }
): Promise<{ items: WorkingTeamAssignedProjectItem[]; total: number }> {
  const where = {
    userId: workingTeamUserId,
    isActive: true,
    cycle: {
      project: { isActive: true },
      ...(onlyActionable
        ? {
            currentStage: { in: ["PLAN", "STUDY"] as Array<"PLAN" | "STUDY"> },
            cycleStatus: {
              in: ["PENDING_REVIEW", "IN_PROGRESS"] as Array<
                "PENDING_REVIEW" | "IN_PROGRESS"
              >,
            },
          }
        : {}),
    },
  };

  const [assignments, total] = await Promise.all([
    prisma.cycleWorkingTeam.findMany({
      where,
      orderBy: { assignedAt: "desc" },
      ...(pagination?.enabled ? { skip: pagination.skip, take: pagination.limit } : {}),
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
          _count: {
            select: {
              workingTeams: { where: { isActive: true } },
            },
          },
        },
      },
      },
    }),
    pagination?.enabled
      ? prisma.cycleWorkingTeam.count({ where })
      : Promise.resolve(0),
  ]);

  const mapped = assignments.map(({ assignedAt, cycle }) => {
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
      workingTeamCount: cycle._count.workingTeams,
      myReviewStatus: myReview?.reviewStatus ?? "PENDING",
    };
  });

  const items = onlyActionable
    ? mapped.filter((item) => item.myReviewStatus !== "COMPLETED")
    : mapped;

  return {
    items,
    total: pagination?.enabled
      ? onlyActionable
        ? items.length
        : total
      : items.length,
  };
}

export async function listAssignedProjects(
  workingTeamUserId: string,
  pagination?: { enabled: boolean; skip: number; limit: number }
) {
  return queryWorkingTeamProjects(workingTeamUserId, true, pagination);
}

export async function listManagedProjects(
  workingTeamUserId: string,
  pagination?: { enabled: boolean; skip: number; limit: number }
) {
  return queryWorkingTeamProjects(workingTeamUserId, false, pagination);
}

export interface WorkingTeamReviewHistoryItem {
  reviewId: string;
  reviewStage: string;
  roundNumber: number;
  versionLabel: string;
  decision: string | null;
  overallComment: string | null;
  totalScore: number | null;
  maxTotalScore: number | null;
  reviewedAt: string | null;
  projectId: string;
  projectCode: string;
  projectName: string;
  projectTypeName: string;
  departmentName: string;
  ownerName: string;
  currentStage: string;
  cycleStatus: string;
  attachments: Array<{
    attachmentId: string;
    fileName: string;
    storageUrl: string | null;
    fileType: string;
    fileSize: number;
  }>;
}

export async function listReviewHistory(
  workingTeamUserId: string,
  pagination?: { enabled: boolean; skip: number; limit: number }
): Promise<{ items: WorkingTeamReviewHistoryItem[]; total: number }> {
  const where = {
    reviewerId: workingTeamUserId,
    reviewStatus: "COMPLETED" as const,
    reviewRound: {
      cycle: {
        project: { isActive: true },
      },
    },
  };

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      orderBy: [{ reviewedAt: "desc" }, { createdAt: "desc" }],
      ...(pagination?.enabled ? { skip: pagination.skip, take: pagination.limit } : {}),
      select: {
      reviewId: true,
      decision: true,
      overallComment: true,
      totalScore: true,
      maxTotalScore: true,
      reviewedAt: true,
      reviewRound: {
        select: {
          reviewStage: true,
          roundNumber: true,
          versionLabel: true,
          cycle: {
            select: {
              currentStage: true,
              cycleStatus: true,
              project: {
                select: {
                  projectId: true,
                  projectCode: true,
                  projectName: true,
                  projectType: { select: { typeName: true } },
                  department: { select: { departmentName: true } },
                  owner: { select: { fullName: true } },
                },
              },
            },
          },
        },
      },
      attachments: {
        orderBy: { uploadedAt: "asc" },
        select: {
          attachmentId: true,
          fileName: true,
          storageUrl: true,
          fileType: true,
          fileSize: true,
        },
      },
      },
    }),
    pagination?.enabled ? prisma.review.count({ where }) : Promise.resolve(0),
  ]);

  const items = reviews.map((rev) => ({
    reviewId: rev.reviewId,
    reviewStage: rev.reviewRound.reviewStage,
    roundNumber: rev.reviewRound.roundNumber,
    versionLabel: rev.reviewRound.versionLabel,
    decision: rev.decision,
    overallComment: rev.overallComment,
    totalScore: rev.totalScore != null ? Number(rev.totalScore) : null,
    maxTotalScore:
      rev.maxTotalScore != null ? Number(rev.maxTotalScore) : null,
    reviewedAt: rev.reviewedAt ? rev.reviewedAt.toISOString() : null,
    projectId: rev.reviewRound.cycle.project.projectId,
    projectCode: rev.reviewRound.cycle.project.projectCode,
    projectName: rev.reviewRound.cycle.project.projectName,
    projectTypeName: rev.reviewRound.cycle.project.projectType.typeName,
    departmentName: rev.reviewRound.cycle.project.department.departmentName,
    ownerName: rev.reviewRound.cycle.project.owner.fullName,
    currentStage: rev.reviewRound.cycle.currentStage,
    cycleStatus: rev.reviewRound.cycle.cycleStatus,
    attachments: rev.attachments.map((att) => ({
      ...att,
      fileSize: Number(att.fileSize),
    })),
  }));

  return { items, total: pagination?.enabled ? total : items.length };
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

  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(input.projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  let savedFileMeta: {
    absPath: string;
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
    if (!input.file.buffer || input.file.size <= 0) {
      throw new HttpError(400, "ไฟล์ที่อัปโหลดต้องไม่เป็นไฟล์ว่าง");
    }
    fs.mkdirSync(REVIEWS_UPLOAD_DIR, { recursive: true });
    const storedFileName = `${Date.now()}-${crypto.randomUUID()}.pdf`;
    const absPath = path.join(REVIEWS_UPLOAD_DIR, storedFileName);
    await fs.promises.writeFile(absPath, input.file.buffer);

    savedFileMeta = {
      absPath,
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

  try {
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
            select: { cycleId: true },
          },
        },
      });

      if (!project || !project.cycles[0]) {
        throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
      }

      const targetCycleId = project.cycles[0].cycleId;
      // Lock cycle row to serialize concurrent final votes
      await tx.$executeRaw`
        SELECT 1 FROM project_cycles WHERE cycle_id = ${targetCycleId}::uuid FOR UPDATE
      `;

      const cycle = await tx.projectCycle.findUnique({
        where: { cycleId: targetCycleId },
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
              status: true,
            },
          },
        },
      });

      if (!cycle) {
        throw new HttpError(400, "ไม่พบรอบการดำเนินงานของโครงการ");
      }
      if (cycle.currentStage !== "PLAN") {
        throw new HttpError(400, "โครงการนี้ไม่ได้อยู่ในขั้นตอน PLAN");
      }
      if (cycle.cycleStatus === "CLOSED" || cycle.cycleStatus === "ARCHIVED") {
        throw new HttpError(400, "โครงการนี้ถูกปิดไปแล้ว");
      }
      if (cycle.cycleStatus === "REVISION_REQUIRED") {
        throw new HttpError(400, "โครงการนี้อยู่ระหว่างรอผู้ดำเนินโครงการแก้ไข");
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
      if (round.status === "COMPLETED" || round.status === "CANCELLED") {
        throw new HttpError(400, "รอบการพิจารณาแผนงานนี้สิ้นสุดแล้ว");
      }

      const existingReview = await tx.review.findUnique({
        where: {
          reviewRoundId_reviewerId: {
            reviewRoundId: round.reviewRoundId,
            reviewerId: input.reviewerId,
          },
        },
        select: { reviewId: true, reviewStatus: true },
      });

      if (existingReview?.reviewStatus === "COMPLETED") {
        throw new HttpError(409, "คุณได้ส่งผลการพิจารณาในรอบนี้ไปแล้ว");
      }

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

    let queuedPlanDeliveryIds: string[] = [];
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

      queuedPlanDeliveryIds = await persistNotificationsInTx(tx, {
        eventType: "REVISION_REQUIRED",
        projectId: project.projectId,
        projectCode: project.projectCode,
        projectName: project.projectName,
        cycleId: cycle.cycleId,
        currentStage: "PLAN",
        ownerUserId: project.ownerId,
        revisionSource: "PLAN_REVIEW",
        dedupRefId: round.reviewRoundId,
        actorName: "คณะทำงานพิจารณาแผนงาน (Working Team)",
        reason: trimmedComment,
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

      queuedPlanDeliveryIds = await persistNotificationsInTx(tx, {
        eventType: "PLAN_APPROVED",
        projectId: project.projectId,
        projectCode: project.projectCode,
        projectName: project.projectName,
        cycleId: cycle.cycleId,
        reviewRoundId: round.reviewRoundId,
        ownerUserId: project.ownerId,
        actorName: "คณะทำงานพิจารณาแผนงาน (Working Team)",
        commentSummary: trimmedComment,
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

    return queuedPlanDeliveryIds;
    }).then((deliveryIds) => {
      dispatchDeliveriesInBackground(deliveryIds);
    });
  } catch (err) {
    if (savedFileMeta) {
      await fs.promises.unlink(savedFileMeta.absPath).catch(() => undefined);
    }
    throw err;
  }

  return getAssignedProjectDetail(input.projectId, input.reviewerId);
}

export async function getStudyEvaluationSetup() {
  const [criteria, programLevels, projectTypes] = await Promise.all([
    prisma.evaluationCriterion.findMany({
      where: { isActive: true, parentCriterionId: null },
      orderBy: [{ sortOrder: "asc" }, { criterionId: "asc" }],
      select: {
        criterionId: true,
        criterionCode: true,
        criterionName: true,
        description: true,
        maxScore: true,
        scoreType: true,
        ratingOptions: true,
        sortOrder: true,
        subCriteria: {
          where: { isActive: true },
          orderBy: [{ sortOrder: "asc" }, { criterionId: "asc" }],
          select: {
            criterionId: true,
            criterionCode: true,
            criterionName: true,
            description: true,
            maxScore: true,
            scoreType: true,
            ratingOptions: true,
            sortOrder: true,
          },
        },
      },
    }),
    prisma.programLevelConfig.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { levelId: "asc" }],
      select: {
        levelId: true,
        levelCode: true,
        levelLabel: true,
        passesTwoThirdsRule: true,
      },
    }),
    prisma.projectType.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: "asc" }, { projectTypeId: "asc" }],
      select: {
        projectTypeId: true,
        typeCode: true,
        typeName: true,
      },
    }),
  ]);

  return {
    criteria: criteria.map((c) => ({
      ...c,
      maxScore: Number(c.maxScore),
      subCriteria: c.subCriteria.map((sub) => ({
        ...sub,
        maxScore: Number(sub.maxScore),
      })),
    })),
    programLevels,
    projectTypes,
  };
}

export interface StudyPageCommentInput {
  targetType: "PAGE" | "SLIDE";
  targetNumber: string;
  commentText: string;
}

export interface StudyScoreInput {
  criterionId: number;
  score?: number;
  ratingLabel?: string;
}

export interface SubmitStudyReviewInput {
  projectId: string;
  reviewerId: string;
  decision: "PASS" | "REVISION";
  comment?: string;
  pageComments?: StudyPageCommentInput[];
  scores?: StudyScoreInput[];
  assessedLevel?: string;
  assessedProjectTypeId?: number;
  files?: Express.Multer.File[];
}

export async function submitStudyReview(input: SubmitStudyReviewInput) {
  if (input.decision !== "PASS" && input.decision !== "REVISION") {
    throw new HttpError(400, "ผลการพิจารณาไม่ถูกต้อง");
  }

  const trimmedComment = (input.comment ?? "").trim();
  const validPageComments = (input.pageComments ?? [])
    .map((item) => ({
      targetType: item.targetType === "SLIDE" ? ("SLIDE" as const) : ("PAGE" as const),
      targetNumber: String(item.targetNumber ?? "").trim(),
      commentText: String(item.commentText ?? "").trim(),
    }))
    .filter((item) => item.commentText.length > 0);

  if (
    input.decision === "REVISION" &&
    validPageComments.length === 0 &&
    !trimmedComment
  ) {
    throw new HttpError(
      400,
      "กรุณาระบุข้อเสนอแนะระบุหน้า/สไลด์ หรือความเห็นภาพรวมก่อนส่งกลับแก้ไข"
    );
  }

  const uploadedFiles = input.files ?? [];
  if (uploadedFiles.length > 10) {
    throw new HttpError(400, "แนบไฟล์ PDF ได้สูงสุด 10 ไฟล์ต่อครั้ง");
  }

  for (const file of uploadedFiles) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== ".pdf") {
      throw new HttpError(400, "รองรับเฉพาะไฟล์แนบ .pdf เท่านั้น");
    }
  }

  fs.mkdirSync(REVIEWS_UPLOAD_DIR, { recursive: true });
  const savedAttachments = await Promise.all(
    uploadedFiles.map(async (file) => {
      const storedFileName = `${Date.now()}-${crypto.randomUUID()}.pdf`;
      const absPath = path.join(REVIEWS_UPLOAD_DIR, storedFileName);
      await fs.promises.writeFile(absPath, file.buffer);
      return {
        absPath,
        originalName: file.originalname.slice(0, 255),
        storedFileName,
        storageKey: `reviews/${storedFileName}`,
        storageUrl: `/uploads/reviews/${storedFileName}`,
        mimeType: file.mimetype || "application/pdf",
        size: file.size,
        checksumSha256: crypto
          .createHash("sha256")
          .update(file.buffer)
          .digest("hex"),
      };
    })
  );

  try {
    await prisma.$transaction(async (tx) => {
      const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(input.projectId)) {
        throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
      }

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
            select: { cycleId: true },
          },
        },
      });

      if (!project || !project.cycles[0]) {
        throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
      }

      const targetCycleId = project.cycles[0].cycleId;
      // Lock cycle row to serialize concurrent final STUDY votes
      await tx.$executeRaw`
        SELECT 1 FROM project_cycles WHERE cycle_id = ${targetCycleId}::uuid FOR UPDATE
      `;

      const cycle = await tx.projectCycle.findUnique({
        where: { cycleId: targetCycleId },
        select: {
          cycleId: true,
          currentStage: true,
          cycleStatus: true,
          workingTeams: {
            where: { isActive: true },
            select: { userId: true },
          },
          reviewRounds: {
            where: { reviewStage: "STUDY" },
            orderBy: { roundNumber: "desc" },
            take: 1,
            select: {
              reviewRoundId: true,
              requiredCount: true,
              status: true,
            },
          },
        },
      });

      if (!cycle) {
        throw new HttpError(404, "ไม่พบข้อมูลรอบการดำเนินงานของโครงการ");
      }
      if (cycle.currentStage !== "STUDY") {
        throw new HttpError(400, "โครงการไม่ได้อยู่ในขั้นตอน STUDY");
      }
      if (cycle.cycleStatus === "REVISION_REQUIRED") {
        throw new HttpError(400, "โครงการนี้อยู่ระหว่างรอผู้ดำเนินโครงการแก้ไข");
      }

      const isAssigned = cycle.workingTeams.some(
        (wt) => wt.userId === input.reviewerId
      );
      if (!isAssigned) {
        throw new HttpError(403, "คุณไม่ได้รับมอบหมายให้ตรวจโครงการนี้");
      }

      let round = cycle.reviewRounds[0];
      if (!round) {
        const requiredCount = Math.max(1, cycle.workingTeams.length);
        round = await tx.reviewRound.create({
          data: {
            cycleId: cycle.cycleId,
            versionLabel: "STUDY_v1.0",
            reviewStage: "STUDY",
            roundNumber: 1,
            reviewerCount: requiredCount,
            requiredCount,
            status: "IN_PROGRESS",
            startedAt: new Date(),
          },
          select: { reviewRoundId: true, requiredCount: true, status: true },
        });
      }
      if (round.status === "COMPLETED" || round.status === "CANCELLED") {
        throw new HttpError(400, "รอบการประเมินผลงานนี้สิ้นสุดแล้ว");
      }

      const reviewerUser = await tx.user.findUnique({
        where: { userId: input.reviewerId },
        select: { fullName: true },
      });
      const reviewerName = reviewerUser?.fullName ?? "Working Team";

      let totalScore: number | null = null;
      let maxTotalScore: number | null = null;
      const scoreRows: Array<{
        criterionId: number;
        score: number | null;
        ratingLabel: string | null;
        criterionTitleSnapshot: string;
        maxScoreSnapshot: number;
      }> = [];

      if (input.scores && input.scores.length > 0) {
        const criteriaIds = input.scores.map((s) => s.criterionId);
        const dbCriteria = await tx.evaluationCriterion.findMany({
          where: { criterionId: { in: criteriaIds } },
          select: {
            criterionId: true,
            criterionName: true,
            maxScore: true,
          },
        });
        const criteriaMap = new Map(
          dbCriteria.map((c) => [c.criterionId, c])
        );

        let sumScore = 0;
        let sumMax = 0;
        const seenCriteria = new Set<number>();
        for (const s of input.scores) {
          if (seenCriteria.has(s.criterionId)) {
            throw new HttpError(400, "พบรายการเกณฑ์การประเมินซ้ำกัน");
          }
          seenCriteria.add(s.criterionId);

          const crit = criteriaMap.get(s.criterionId);
          if (!crit) continue;
          const maxNum = Number(crit.maxScore);
          let numScore: number | null = null;
          if (s.score != null) {
            numScore = Number(s.score);
            if (!Number.isFinite(numScore) || numScore < 0 || numScore > maxNum) {
              throw new HttpError(
                400,
                `คะแนนของหัวข้อ "${crit.criterionName}" ต้องอยู่ระหว่าง 0 ถึง ${maxNum}`
              );
            }
            sumScore += numScore;
          }
          sumMax += maxNum;
          scoreRows.push({
            criterionId: crit.criterionId,
            score: numScore,
            ratingLabel: s.ratingLabel ?? null,
            criterionTitleSnapshot: crit.criterionName.slice(0, 255),
            maxScoreSnapshot: maxNum,
          });
        }
        totalScore = sumScore;
        maxTotalScore = sumMax > 0 ? sumMax : null;
      }

      const existingReview = await tx.review.findUnique({
        where: {
          reviewRoundId_reviewerId: {
            reviewRoundId: round.reviewRoundId,
            reviewerId: input.reviewerId,
          },
        },
      });

      if (existingReview?.reviewStatus === "COMPLETED") {
        throw new HttpError(409, "คุณได้ส่งผลการประเมินในรอบนี้ไปแล้ว");
      }

      const review = existingReview
        ? await tx.review.update({
            where: { reviewId: existingReview.reviewId },
            data: {
              reviewStatus: "COMPLETED",
              decision: input.decision,
              assessedLevel: input.assessedLevel || null,
              assessedProjectTypeId: input.assessedProjectTypeId ?? null,
              totalScore,
              maxTotalScore,
              overallComment: trimmedComment || null,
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
              assessedLevel: input.assessedLevel || null,
              assessedProjectTypeId: input.assessedProjectTypeId ?? null,
              totalScore,
              maxTotalScore,
              overallComment: trimmedComment || null,
              startedAt: new Date(),
              reviewedAt: new Date(),
            },
          });

      if (scoreRows.length > 0) {
        await tx.reviewScore.deleteMany({
          where: { reviewId: review.reviewId },
        });
        await tx.reviewScore.createMany({
          data: scoreRows.map((row) => ({
            reviewId: review.reviewId,
            criterionId: row.criterionId,
            score: row.score,
            ratingLabel: row.ratingLabel,
            criterionTitleSnapshot: row.criterionTitleSnapshot,
            maxScoreSnapshot: row.maxScoreSnapshot,
          })),
        });
      }

      if (validPageComments.length > 0) {
        for (const [idx, pc] of validPageComments.entries()) {
          await tx.reviewComment.create({
            data: {
              reviewId: review.reviewId,
              userId: input.reviewerId,
              targetType: pc.targetType,
              targetNumber: pc.targetNumber || null,
              commentText: pc.commentText,
              sortOrder: idx + 1,
            },
          });
        }
      } else if (trimmedComment) {
        await tx.reviewComment.create({
          data: {
            reviewId: review.reviewId,
            userId: input.reviewerId,
            targetType: "GENERAL",
            commentText: trimmedComment,
          },
        });
      }

      for (const att of savedAttachments) {
        await tx.reviewAttachment.create({
          data: {
            reviewId: review.reviewId,
            uploadedBy: input.reviewerId,
            fileName: att.originalName,
            storedFileName: att.storedFileName,
            storageProvider: "LOCAL",
            storageContainer: "reviews",
            storageKey: att.storageKey,
            storageUrl: att.storageUrl,
            fileType: "PDF",
            mimeType: att.mimeType,
            fileSize: BigInt(att.size),
            checksumSha256: att.checksumSha256,
          },
        });
      }

      const allReviews = await tx.review.findMany({
        where: { reviewRoundId: round.reviewRoundId },
        select: {
          reviewStatus: true,
          decision: true,
          totalScore: true,
          maxTotalScore: true,
          assessedLevel: true,
        },
      });

      const completedReviews = allReviews.filter(
        (r) => r.reviewStatus === "COMPLETED"
      );
      const completedCount = completedReviews.length;
      const hasRevision = completedReviews.some(
        (r) => r.decision === "REVISION"
      );
      const requiredCount = Math.max(
        round.requiredCount,
        cycle.workingTeams.length
      );
      const allReviewed = completedCount >= requiredCount;

      let queuedStudyDeliveryIds: string[] = [];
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
            newStage: cycle.currentStage,
            oldStatus: cycle.cycleStatus,
            newStatus: "IN_PROGRESS",
            actionLabel: `Working Team ตรวจผลงานฉบับเต็ม (${completedCount}/${requiredCount} คน)`,
            changeReason:
              trimmedComment ||
              `บันทึกผลการประเมินจาก ${reviewerName} แล้ว รอสมาชิก Working Team ท่านอื่น`,
          },
        });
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
          data: {
            currentStage: "DO",
            cycleStatus: "REVISION_REQUIRED",
          },
        });

        await tx.statusHistory.create({
          data: {
            cycleId: cycle.cycleId,
            changedBy: input.reviewerId,
            actorRole: "WORKING_TEAM",
            oldStage: cycle.currentStage,
            newStage: "DO",
            oldStatus: cycle.cycleStatus,
            newStatus: "REVISION_REQUIRED",
            actionLabel:
              "Working Team ตรวจผลงานครบทุกคน · ส่งกลับแก้ไขผลงาน (DO)",
            changeReason:
              trimmedComment ||
              "กรุณาตรวจสอบข้อเสนอแนะและอัปโหลดไฟล์ผลงานแก้ไขใหม่",
          },
        });

        queuedStudyDeliveryIds = await persistNotificationsInTx(tx, {
          eventType: "REVISION_REQUIRED",
          projectId: project.projectId,
          projectCode: project.projectCode,
          projectName: project.projectName,
          cycleId: cycle.cycleId,
          currentStage: "DO",
          ownerUserId: project.ownerId,
          revisionSource: "STUDY_REVIEW",
          dedupRefId: round.reviewRoundId,
          actorName: "คณะทำงานประเมินผลงาน (Working Team)",
          reason:
            trimmedComment ||
            "กรุณาตรวจสอบข้อเสนอแนะรายหน้า/สไลด์ในระบบ และอัปโหลดไฟล์ผลงานฉบับแก้ไข",
        });
      } else {
        const scoredReviews = completedReviews.filter(
          (r) => r.totalScore != null
        );
        const avgTotal =
          scoredReviews.length > 0
            ? scoredReviews.reduce((s, r) => s + Number(r.totalScore), 0) /
              scoredReviews.length
            : null;
        const maxTotal =
          scoredReviews.find((r) => r.maxTotalScore != null)?.maxTotalScore ??
          null;

        await tx.reviewRound.update({
          where: { reviewRoundId: round.reviewRoundId },
          data: {
            reviewedCount: completedCount,
            averageTotalScore: avgTotal,
            maxTotalScore: maxTotal != null ? Number(maxTotal) : null,
            status: "COMPLETED",
            completedAt: new Date(),
          },
        });

        await tx.projectCycle.update({
          where: { cycleId: cycle.cycleId },
          data: {
            currentStage: "CLOSED",
            cycleStatus: "PENDING_REVIEW",
            approvedReviewRoundId: round.reviewRoundId,
          },
        });

        await tx.statusHistory.create({
          data: {
            cycleId: cycle.cycleId,
            changedBy: input.reviewerId,
            actorRole: "WORKING_TEAM",
            oldStage: cycle.currentStage,
            newStage: "CLOSED",
            oldStatus: cycle.cycleStatus,
            newStatus: "PENDING_REVIEW",
            actionLabel:
              "Working Team ประเมินผลงานครบทุกคน · รอ Admin ปิดโครงการ",
            changeReason:
              trimmedComment ||
              "คณะทำงานประเมินผลงานครบทุกคนแล้ว ส่งต่อให้ Admin ตรวจสอบและปิดโครงการ",
          },
        });

        queuedStudyDeliveryIds = await persistNotificationsInTx(tx, {
          eventType: "STUDY_APPROVED",
          projectId: project.projectId,
          projectCode: project.projectCode,
          projectName: project.projectName,
          cycleId: cycle.cycleId,
          reviewRoundId: round.reviewRoundId,
          ownerUserId: project.ownerId,
          averageScore: avgTotal,
          maxScore: maxTotal != null ? Number(maxTotal) : null,
          actorName: "คณะทำงานประเมินผลงาน (Working Team)",
          commentSummary: trimmedComment || null,
          notifyAdminsToClose: true,
        });
      }

      await recordAuditLog(
        {
          userId: input.reviewerId,
          action: "REVIEW",
          category: "REVIEW",
          subType:
            input.decision === "PASS" ? "APPROVE_STUDY" : "RETURN_STUDY",
          entityType: "PROJECT",
          entityId: project.projectId,
          actorName: reviewerName,
          actorRole: "WORKING_TEAM",
          description: `บันทึกผลตรวจ STUDY โครงการ ${project.projectCode} (${input.decision})`,
        },
        tx
      );

      return queuedStudyDeliveryIds;
    }).then((deliveryIds) => {
      dispatchDeliveriesInBackground(deliveryIds);
    });
  } catch (err) {
    await Promise.all(
      savedAttachments.map((att) =>
        fs.promises.unlink(att.absPath).catch(() => undefined)
      )
    );
    throw err;
  }

  return getAssignedProjectDetail(input.projectId, input.reviewerId);
}
