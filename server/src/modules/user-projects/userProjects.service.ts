import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prisma from "../../config/prisma.js";
import type { FileType, Prisma } from "../../generated/prisma/index.js";
import { HttpError } from "../../utils/httpError.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECTS_UPLOAD_DIR = path.resolve(__dirname, "../../../uploads/projects");

export interface SubmitMemberInput {
  memberName: string;
  memberEmployeeId?: string;
  memberPosition?: string;
  memberDepartment?: string;
}

export interface SubmitAiMetaInput {
  modelName?: string;
  extractionSource?: "LLM" | "RULE_FALLBACK";
  durationMs?: number;
  aiReview?: Record<string, unknown>;
}

export interface SubmitProjectInput {
  userId: string;
  projectName: string;
  projectTypeId?: number;
  departmentId: number;
  contactPhone: string;
  objectives: string;
  expectedOutcomes: string;
  planSummary?: string;
  abstractText?: string;
  aiConfirmed: boolean;
  members: SubmitMemberInput[];
  aiMeta?: SubmitAiMetaInput;
  file: Express.Multer.File;
}

function resolveFileType(originalName: string): FileType {
  const ext = path.extname(originalName).toLowerCase();
  if (ext === ".pdf") return "PDF";
  if (ext === ".docx") return "DOCX";
  return "OTHER";
}

function sanitizeOriginalFilename(originalName: string): string {
  // Handle Latin-1 encoded UTF-8 filenames from some browsers/multer setups
  try {
    const decoded = Buffer.from(originalName, "latin1").toString("utf8");
    if (!decoded.includes("\ufffd") && /[\u0E00-\u0E7F]/.test(decoded)) {
      return decoded;
    }
  } catch {
    // ignore
  }
  return originalName;
}

async function generateNextProjectCode(
  tx: Prisma.TransactionClient,
  fiscalYear: number
): Promise<string> {
  const prefix = `QC-${fiscalYear}-`;
  const latest = await tx.project.findFirst({
    where: { projectCode: { startsWith: prefix } },
    orderBy: { projectCode: "desc" },
    select: { projectCode: true },
  });

  let nextNumber = 1;
  if (latest?.projectCode) {
    const tail = latest.projectCode.slice(prefix.length);
    const parsed = Number.parseInt(tail, 10);
    if (!Number.isNaN(parsed) && parsed >= 1) {
      nextNumber = parsed + 1;
    }
  }

  return `${prefix}${String(nextNumber).padStart(3, "0")}`;
}

export async function submitUserProject(input: SubmitProjectInput) {
  const projectName = input.projectName.trim();
  const objectives = input.objectives.trim();
  const expectedOutcomes = input.expectedOutcomes.trim();
  const planSummary = (input.planSummary ?? "").trim();
  const abstractText = (input.abstractText ?? "").trim();
  const phoneDigits = input.contactPhone.replace(/\D/g, "");

  if (!projectName) {
    throw new HttpError(400, "กรุณาระบุชื่อโครงการ");
  }
  if (!Number.isInteger(input.departmentId) || input.departmentId <= 0) {
    throw new HttpError(400, "กรุณาเลือกหน่วยงาน / แผนก");
  }
  if (phoneDigits.length !== 10) {
    throw new HttpError(400, "กรุณาระบุเบอร์ติดต่อให้ครบ 10 หลัก");
  }
  if (!objectives) {
    throw new HttpError(400, "กรุณาระบุวัตถุประสงค์โครงการ");
  }
  if (!expectedOutcomes) {
    throw new HttpError(400, "กรุณาระบุผลที่คาดว่าจะได้รับ");
  }
  if (!input.aiConfirmed) {
    throw new HttpError(400, "กรุณายืนยันความถูกต้องของข้อมูลและบทสรุปก่อนส่งพิจารณา");
  }

  const validMembers = input.members
    .map((m) => ({
      memberName: (m.memberName ?? "").trim(),
      memberEmployeeId: (m.memberEmployeeId ?? "").trim().slice(0, 10) || null,
      memberPosition: (m.memberPosition ?? "").trim().slice(0, 150) || null,
      memberDepartment: (m.memberDepartment ?? "").trim().slice(0, 150) || null,
    }))
    .filter((m) => m.memberName.length > 0);

  if (validMembers.length === 0) {
    throw new HttpError(400, "กรุณาระบุรายชื่อสมาชิกโครงการอย่างน้อย 1 คน");
  }

  const ext = path.extname(input.file.originalname).toLowerCase();
  if (![".pdf", ".docx", ".doc"].includes(ext)) {
    throw new HttpError(400, "รองรับเฉพาะไฟล์ .pdf, .docx และ .doc เท่านั้น");
  }

  const [projectType, department, submitter] = await Promise.all([
    input.projectTypeId && Number.isInteger(input.projectTypeId) && input.projectTypeId > 0
      ? prisma.projectType.findFirst({
          where: { projectTypeId: input.projectTypeId, isActive: true },
          select: { projectTypeId: true, typeName: true },
        })
      : prisma.projectType.findFirst({
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { projectTypeId: true, typeName: true },
        }),
    prisma.department.findFirst({
      where: { departmentId: input.departmentId, isActive: true },
      select: { departmentId: true, departmentName: true },
    }),
    prisma.user.findUnique({
      where: { userId: input.userId },
      select: { userId: true, fullName: true, employeeId: true },
    }),
  ]);

  if (!projectType) {
    throw new HttpError(400, "ไม่พบประเภทผลงานที่เลือก");
  }
  if (!department) {
    throw new HttpError(400, "ไม่พบหน่วยงาน / แผนกที่เลือก");
  }
  if (!submitter) {
    throw new HttpError(401, "ไม่พบข้อมูลผู้ใช้งาน");
  }

  fs.mkdirSync(PROJECTS_UPLOAD_DIR, { recursive: true });
  const storedFileName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
  const absoluteFilePath = path.join(PROJECTS_UPLOAD_DIR, storedFileName);
  const storageKey = `projects/${storedFileName}`;
  const storageUrl = `/uploads/projects/${storedFileName}`;
  const checksumSha256 = crypto
    .createHash("sha256")
    .update(input.file.buffer)
    .digest("hex");
  const cleanOriginalName = sanitizeOriginalFilename(input.file.originalname);
  const fileType = resolveFileType(cleanOriginalName);

  await fs.promises.writeFile(absoluteFilePath, input.file.buffer);

  const fiscalYear = new Date().getFullYear() + 543;
  const formattedPhone = `${phoneDigits.slice(0, 3)}-${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`;

  try {
    const result = await prisma.$transaction(async (tx) => {
      const projectCode = await generateNextProjectCode(tx, fiscalYear);

      const project = await tx.project.create({
        data: {
          projectTypeId: projectType.projectTypeId,
          ownerId: submitter.userId,
          departmentId: department.departmentId,
          projectCode,
          projectName,
          sourceType: "NEW",
          objectives,
          expectedOutcomes,
          contactPhone: formattedPhone,
        },
      });

      const memberEmployeeIds = Array.from(
        new Set(
          validMembers
            .map((m) => m.memberEmployeeId)
            .filter((id): id is string => Boolean(id))
        )
      );
      const matchedUsers =
        memberEmployeeIds.length > 0
          ? await tx.user.findMany({
              where: { employeeId: { in: memberEmployeeIds } },
              select: { userId: true, employeeId: true },
            })
          : [];
      const userIdByEmployeeId = new Map(
        matchedUsers.map((u) => [u.employeeId, u.userId])
      );

      await tx.projectMember.createMany({
        data: validMembers.map((m, index) => ({
          projectId: project.projectId,
          userId:
            (m.memberEmployeeId
              ? userIdByEmployeeId.get(m.memberEmployeeId)
              : undefined) ?? (index === 0 ? submitter.userId : null),
          memberEmployeeId: m.memberEmployeeId,
          memberName: m.memberName,
          memberPosition: m.memberPosition,
          memberDepartment: m.memberDepartment,
          isLeader: index === 0,
          sortOrder: index + 1,
        })),
      });

      const cycle = await tx.projectCycle.create({
        data: {
          projectId: project.projectId,
          cycleNumber: 1,
          currentStage: "PLAN",
          cycleStatus: "PENDING_REVIEW",
          fiscalYear,
          planSummary: planSummary || null,
          abstractText: abstractText || null,
          aiConfirmedAt: new Date(),
          startedAt: new Date(),
        },
      });

      const projectFile = await tx.projectFile.create({
        data: {
          cycleId: cycle.cycleId,
          fileStage: "PLAN",
          documentName: "บทคัดย่อโครงการ (Abstract)",
          description: "ไฟล์บทคัดย่อโครงการที่อัปโหลดในขั้นตอน Plan",
        },
      });

      const fileVersion = await tx.fileVersion.create({
        data: {
          fileId: projectFile.fileId,
          versionNumber: "1.0",
          fileIndex: 1,
          versionLabel: "PLAN_v1.0",
          fileName: cleanOriginalName.slice(0, 255),
          storedFileName,
          storageProvider: "LOCAL",
          storageContainer: "projects",
          storageKey,
          storageUrl,
          fileType,
          mimeType: input.file.mimetype || "application/octet-stream",
          fileSize: BigInt(input.file.size),
          checksumSha256,
          uploadedBy: submitter.userId,
          isLatest: true,
        },
      });

      await tx.statusHistory.create({
        data: {
          cycleId: cycle.cycleId,
          changedBy: submitter.userId,
          actorRole: "USER",
          oldStage: null,
          newStage: "PLAN",
          oldStatus: null,
          newStatus: "PENDING_REVIEW",
          actionLabel: "ส่งแผนงาน / บทคัดย่อโครงการ",
          changeReason: "ผู้ใช้งานส่งบทคัดย่อโครงการเข้าสู่ระบบเพื่อรอ Admin มอบหมาย Working Team",
        },
      });

      if (input.aiMeta || planSummary) {
        const missingFieldsJson = Array.isArray(input.aiMeta?.aiReview?.missingFields)
          ? (input.aiMeta.aiReview.missingFields as Prisma.InputJsonValue)
          : undefined;

        const aiJob = await tx.aiProcessingJob.create({
          data: {
            cycleId: cycle.cycleId,
            requestedBy: submitter.userId,
            jobType: "SUMMARY",
            status: "COMPLETED",
            resultSummary: planSummary || null,
            extractedData: input.aiMeta?.aiReview
              ? (input.aiMeta.aiReview as Prisma.InputJsonValue)
              : undefined,
            modelName: input.aiMeta?.modelName || null,
            extractionSource:
              input.aiMeta?.extractionSource === "LLM" ? "AI" : "RULE_BASED",
            missingFields: missingFieldsJson,
            totalMs: input.aiMeta?.durationMs ?? null,
            pipelineVersion: "openrouter-v1",
            startedAt: new Date(),
            completedAt: new Date(),
          },
        });

        await tx.aiJobFile.create({
          data: {
            aiJobId: aiJob.aiJobId,
            versionId: fileVersion.versionId,
            originalFileName: cleanOriginalName.slice(0, 255),
            fileChecksumSha256: checksumSha256,
            storageProvider: "LOCAL",
            storageKey,
            fileType,
            fileSize: BigInt(input.file.size),
            fileRole: "PRIMARY_ABSTRACT",
          },
        });
      }

      const admins = await tx.user.findMany({
        where: { role: "ADMIN", isActive: true },
        select: { userId: true },
      });

      if (admins.length > 0) {
        await tx.notification.createMany({
          data: admins.map((admin) => ({
            userId: admin.userId,
            cycleId: cycle.cycleId,
            eventKey: `PROJECT_SUBMITTED:${cycle.cycleId}:${admin.userId}`,
            eventType: "PROJECT_SUBMITTED",
            recipientRole: "ADMIN",
            subject: `มีโครงการใหม่ส่งบทคัดย่อ: ${projectCode}`,
            message: `${submitter.fullName} (${department.departmentName}) ได้ส่งแผนงาน/บทคัดย่อโครงการ "${projectName}" (${projectType.typeName}) เพื่อรอ Admin มอบหมาย Working Team พิจารณา`,
          })),
          skipDuplicates: true,
        });
      }

      return {
        projectId: project.projectId,
        projectCode: project.projectCode,
        projectName: project.projectName,
        cycleId: cycle.cycleId,
        currentStage: cycle.currentStage,
        cycleStatus: cycle.cycleStatus,
        fiscalYear: cycle.fiscalYear,
        fileUrl: storageUrl,
        fileName: cleanOriginalName,
      };
    });

    return result;
  } catch (error) {
    await fs.promises.unlink(absoluteFilePath).catch(() => {});
    throw error;
  }
}

async function buildAccessibleProjectWhere(
  userId: string
): Promise<Prisma.ProjectWhereInput> {
  const currentUser = await prisma.user.findUnique({
    where: { userId },
    select: { employeeId: true },
  });

  return {
    isActive: true,
    OR: [
      { ownerId: userId },
      {
        members: {
          some: {
            OR: [
              { userId },
              ...(currentUser?.employeeId
                ? [{ memberEmployeeId: currentUser.employeeId }]
                : []),
            ],
          },
        },
      },
    ],
  };
}

export async function listMyProjects(userId: string) {
  const accessibleWhere = await buildAccessibleProjectWhere(userId);
  const projects = await prisma.project.findMany({
    where: accessibleWhere,
    orderBy: { createdAt: "desc" },
    select: {
      projectId: true,
      ownerId: true,
      projectCode: true,
      projectName: true,
      createdAt: true,
      projectType: { select: { projectTypeId: true, typeName: true } },
      department: { select: { departmentId: true, departmentName: true } },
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
          contestEligible: true,
          contestDecision: true,
          startedAt: true,
          closedAt: true,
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
          _count: {
            select: {
              workingTeams: { where: { isActive: true } },
            },
          },
        },
      },
    },
  });

  return projects.map((p) => {
    const c = p.cycles[0] ?? null;
    const isOwner = p.ownerId === userId;
    return {
      ...p,
      ownerId: undefined,
      isOwner,
      latestCycle: c
        ? {
            cycleId: c.cycleId,
            cycleNumber: c.cycleNumber,
            currentStage: c.currentStage,
            cycleStatus: c.cycleStatus,
            fiscalYear: c.fiscalYear,
            planSummary: c.planSummary,
            contestEligible: c.contestEligible,
            contestDecision: c.contestDecision,
            startedAt: c.startedAt,
            closedAt: c.closedAt,
            updatedAt: c.updatedAt,
            finalProgramLevel: c.finalProgramLevelConfig ?? null,
            averageTotalScore:
              c.approvedReviewRound?.averageTotalScore != null
                ? Number(c.approvedReviewRound.averageTotalScore)
                : null,
            maxTotalScore:
              c.approvedReviewRound?.maxTotalScore != null
                ? Number(c.approvedReviewRound.maxTotalScore)
                : null,
            workingTeamCount: c._count.workingTeams,
          }
        : null,
      cycles: undefined,
    };
  });
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getMyProjectDetail(projectId: string, userId: string) {
  if (!UUID_REGEX.test(projectId)) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }

  const accessibleWhere = await buildAccessibleProjectWhere(userId);
  const project = await prisma.project.findFirst({
    where: { ...accessibleWhere, projectId },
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
          startedAt: true,
          closedAt: true,
          createdAt: true,
          updatedAt: true,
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
                  reviewerRole: true,
                  decision: true,
                  totalScore: true,
                  maxTotalScore: true,
                  overallComment: true,
                  reviewedAt: true,
                  reviewer: { select: { fullName: true, position: true } },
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
  const latestCycle = rawCycle
    ? {
        ...rawCycle,
        files: rawCycle.files.map((f) => ({
          ...f,
          versions: f.versions.map((v) => ({
            ...v,
            fileSize: Number(v.fileSize),
          })),
        })),
        reviewRounds: rawCycle.reviewRounds.map((rr) => ({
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
          })),
        })),
        latestAiJob: rawCycle.aiJobs[0] ?? null,
        aiJobs: undefined,
      }
    : null;

  return {
    ...project,
    ownerId: undefined,
    isOwner: project.ownerId === userId,
    latestCycle,
    cycles: undefined,
  };
}
