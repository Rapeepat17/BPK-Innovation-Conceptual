import prisma from "../../config/prisma.js";
import type { Prisma } from "../../generated/prisma/index.js";
import { HttpError } from "../../utils/httpError.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface LoadProjectDetailOptions {
  /** เงื่อนไขเพิ่มเติม เช่น scope เจ้าของ/สมาชิกสำหรับฝั่ง user */
  scopeWhere?: Prisma.ProjectWhereInput;
  /** ระบุเพื่อคำนวณ isOwner (ฝั่ง user) — ถ้าไม่ส่งจะไม่คำนวณ */
  viewerUserId?: string;
}

export async function loadProjectDetail(
  projectId: string,
  options: LoadProjectDetailOptions = {}
) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  const project = await prisma.project.findFirst({
    where: { ...(options.scopeWhere ?? {}), projectId },
    select: {
      projectId: true,
      ownerId: true,
      projectCode: true,
      projectName: true,
      description: true,
      objectives: true,
      expectedOutcomes: true,
      contactPhone: true,
      createdAt: true,
      updatedAt: true,
      projectType: {
        select: { projectTypeId: true, typeCode: true, typeName: true },
      },
      department: {
        select: { departmentId: true, departmentName: true },
      },
      owner: {
        select: {
          userId: true,
          fullName: true,
          email: true,
          phone: true,
          employeeId: true,
        },
      },
      members: {
        orderBy: { sortOrder: "asc" },
        select: {
          projectMemberId: true,
          memberEmployeeId: true,
          memberName: true,
          memberPosition: true,
          memberDepartment: true,
          isLeader: true,
          sortOrder: true,
        },
      },
      cycles: {
        orderBy: { cycleNumber: "desc" },
        take: 1,
        select: {
          cycleId: true,
          cycleNumber: true,
          currentStage: true,
          cycleStatus: true,
          fiscalYear: true,
          planSummary: true,
          abstractText: true,
          aiConfirmedAt: true,
          contestEligible: true,
          contestDecision: true,
          recommendedContests: true,
          startedAt: true,
          closedAt: true,
          createdAt: true,
          updatedAt: true,
          finalProgramLevelConfig: {
            select: {
              levelCode: true,
              levelLabel: true,
              passesTwoThirdsRule: true,
            },
          },
          approvedReviewRound: {
            select: {
              averageTotalScore: true,
              maxTotalScore: true,
            },
          },
          workingTeams: {
            where: { isActive: true },
            orderBy: { assignedAt: "asc" },
            select: {
              cycleWorkingTeamId: true,
              assignedAt: true,
              user: {
                select: {
                  userId: true,
                  fullName: true,
                  email: true,
                  phone: true,
                  position: true,
                  department: { select: { departmentName: true } },
                },
              },
            },
          },
          files: {
            where: { isActive: true },
            orderBy: { createdAt: "asc" },
            select: {
              fileId: true,
              fileStage: true,
              documentName: true,
              description: true,
              createdAt: true,
              versions: {
                orderBy: [{ versionNumber: "desc" }, { fileIndex: "asc" }],
                select: {
                  versionId: true,
                  versionNumber: true,
                  versionLabel: true,
                  fileName: true,
                  storageUrl: true,
                  fileType: true,
                  fileSize: true,
                  isLatest: true,
                  uploadedAt: true,
                },
              },
            },
          },
          reviewRounds: {
            orderBy: { roundNumber: "desc" },
            select: {
              reviewRoundId: true,
              reviewStage: true,
              roundNumber: true,
              versionLabel: true,
              status: true,
              averageTotalScore: true,
              maxTotalScore: true,
              completedAt: true,
              reviews: {
                where: { reviewStatus: "COMPLETED" },
                select: {
                  reviewId: true,
                  reviewerId: true,
                  reviewerRole: true,
                  decision: true,
                  assessedLevel: true,
                  assessedProjectTypeId: true,
                  totalScore: true,
                  maxTotalScore: true,
                  overallComment: true,
                  reviewedAt: true,
                  reviewer: { select: { userId: true, fullName: true, position: true } },
                  assessedLevelConfig: {
                    select: { levelCode: true, levelLabel: true },
                  },
                  assessedProjectTypeConfig: {
                    select: { projectTypeId: true, typeName: true },
                  },
                  scores: {
                    orderBy: { criterionId: "asc" },
                    select: {
                      scoreId: true,
                      criterionId: true,
                      score: true,
                      ratingLabel: true,
                      criterionTitleSnapshot: true,
                      maxScoreSnapshot: true,
                    },
                  },
                  comments: {
                    orderBy: { sortOrder: "asc" },
                    select: {
                      commentId: true,
                      targetType: true,
                      targetNumber: true,
                      commentText: true,
                      createdAt: true,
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
                      uploadedAt: true,
                    },
                  },
                },
              },
            },
          },
          statusHistories: {
            orderBy: { createdAt: "desc" },
            select: {
              statusHistoryId: true,
              actorRole: true,
              oldStage: true,
              newStage: true,
              oldStatus: true,
              newStatus: true,
              actionLabel: true,
              changeReason: true,
              createdAt: true,
              changedByUser: { select: { fullName: true } },
            },
          },
          aiJobs: {
            where: { status: "COMPLETED" },
            orderBy: { createdAt: "desc" },
            take: 1,
            select: {
              aiJobId: true,
              resultSummary: true,
              extractedData: true,
              modelName: true,
              extractionSource: true,
              completedAt: true,
            },
          },
        },
      },
    },
  });
  if (!project) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  const rawCycle = project.cycles[0] ?? null;
  const formattedReviewRounds = rawCycle
    ? rawCycle.reviewRounds.map((rr) => ({
        ...rr,
        averageTotalScore:
          rr.averageTotalScore != null ? Number(rr.averageTotalScore) : null,
        maxTotalScore:
          rr.maxTotalScore != null ? Number(rr.maxTotalScore) : null,
        reviews: rr.reviews.map((rev) => ({
          ...rev,
          totalScore: rev.totalScore != null ? Number(rev.totalScore) : null,
          maxTotalScore:
            rev.maxTotalScore != null ? Number(rev.maxTotalScore) : null,
          scores: rev.scores.map((s) => ({
            ...s,
            score: s.score != null ? Number(s.score) : null,
            maxScoreSnapshot: Number(s.maxScoreSnapshot),
          })),
          attachments: rev.attachments.map((att) => ({
            ...att,
            fileSize: Number(att.fileSize),
          })),
        })),
      }))
    : [];

  const isInActiveReviewStage =
    rawCycle != null &&
    (rawCycle.currentStage === "PLAN" || rawCycle.currentStage === "STUDY") &&
    (rawCycle.cycleStatus === "PENDING_REVIEW" ||
      rawCycle.cycleStatus === "IN_PROGRESS");

  const activeReviewRound = isInActiveReviewStage
    ? (formattedReviewRounds.find(
        (rr) =>
          rr.reviewStage === rawCycle.currentStage && rr.status !== "CANCELLED"
      ) ?? null)
    : null;

  const latestCycle = rawCycle
    ? {
        ...rawCycle,
        finalProgramLevel: rawCycle.finalProgramLevelConfig ?? null,
        finalProgramLevelConfig: undefined,
        approvedReviewRound: rawCycle.approvedReviewRound
          ? {
              averageTotalScore:
                rawCycle.approvedReviewRound.averageTotalScore != null
                  ? Number(rawCycle.approvedReviewRound.averageTotalScore)
                  : null,
              maxTotalScore:
                rawCycle.approvedReviewRound.maxTotalScore != null
                  ? Number(rawCycle.approvedReviewRound.maxTotalScore)
                  : null,
            }
          : null,
        files: rawCycle.files.map((f) => ({
          ...f,
          versions: f.versions.map((v) => ({
            ...v,
            fileSize: Number(v.fileSize),
          })),
        })),
        reviewRounds: formattedReviewRounds,
        activeReviewRound,
        latestAiJob: rawCycle.aiJobs[0] ?? null,
        aiJobs: undefined,
      }
    : null;

  return {
    ...project,
    ownerId: undefined,
    isOwner: options.viewerUserId
      ? project.ownerId === options.viewerUserId
      : undefined,
    latestCycle,
    cycles: undefined,
  };
}
