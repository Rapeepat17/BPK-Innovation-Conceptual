import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import prisma from "../../config/prisma.js";
import type { FileType, Prisma } from "../../generated/prisma/index.js";
import { HttpError } from "../../utils/httpError.js";
import { recordAuditLog } from "../../utils/auditLog.js";
import { loadProjectDetail } from "../projects/projectDetail.service.js";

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
  continueProjectId?: string;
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
  if (ext === ".ppt") return "PPT";
  if (ext === ".pptx") return "PPTX";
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
      select: { userId: true, fullName: true, employeeId: true, role: true },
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

  const fiscalYear = new Date().getFullYear();
  const formattedPhone = `${phoneDigits.slice(0, 3)}-${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`;

  try {
    const result = await prisma.$transaction(async (tx) => {
      let project: { projectId: string; projectCode: string; projectName: string };
      let nextCycleNumber = 1;

      if (input.continueProjectId) {
        const uuidRegex =
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        if (!uuidRegex.test(input.continueProjectId)) {
          throw new HttpError(400, "รหัสอ้างอิงโครงการไม่ถูกต้อง");
        }

        const existingProject = await tx.project.findFirst({
          where: {
            projectId: input.continueProjectId,
            isActive: true,
          },
          select: {
            projectId: true,
            projectCode: true,
            ownerId: true,
            cycles: {
              orderBy: { cycleNumber: "desc" },
              take: 1,
              select: {
                cycleNumber: true,
                cycleStatus: true,
              },
            },
          },
        });

        if (!existingProject) {
          throw new HttpError(404, "ไม่พบโครงการเดิมที่ต้องการดำเนินการต่อ");
        }
        if (existingProject.ownerId !== submitter.userId) {
          throw new HttpError(
            403,
            "เฉพาะผู้ดำเนินโครงการเท่านั้นที่สามารถเริ่มรอบใหม่ได้"
          );
        }

        const latestCycle = existingProject.cycles[0];
        if (
          !latestCycle ||
          (latestCycle.cycleStatus !== "CLOSED" &&
            latestCycle.cycleStatus !== "ARCHIVED")
        ) {
          throw new HttpError(
            400,
            "โครงการนี้ยังไม่ปิดรอบการดำเนินงาน ไม่สามารถเริ่มรอบใหม่ได้"
          );
        }

        nextCycleNumber = latestCycle.cycleNumber + 1;
        project = await tx.project.update({
          where: { projectId: existingProject.projectId },
          data: {
            departmentId: department.departmentId,
            projectName,
            sourceType: "CONTINUATION",
            objectives,
            expectedOutcomes,
            contactPhone: formattedPhone,
          },
        });

        await tx.projectMember.deleteMany({
          where: { projectId: existingProject.projectId },
        });
      } else {
        const projectCode = await generateNextProjectCode(tx, fiscalYear);

        project = await tx.project.create({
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
      }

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
          cycleNumber: nextCycleNumber,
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
          actionLabel:
            nextCycleNumber > 1
              ? `ส่งแผนงาน / บทคัดย่อโครงการ (รอบที่ ${nextCycleNumber})`
              : "ส่งแผนงาน / บทคัดย่อโครงการ",
          changeReason:
            nextCycleNumber > 1
              ? `ผู้ใช้งานเริ่มดำเนินการรอบที่ ${nextCycleNumber} และส่งบทคัดย่อโครงการเข้าสู่ระบบ`
              : "ผู้ใช้งานส่งบทคัดย่อโครงการเข้าสู่ระบบเพื่อรอ Admin มอบหมาย Working Team",
        },
      });

      await recordAuditLog(
        {
          userId: submitter.userId,
          action: "CREATE",
          category: "SUBMISSION",
          subType: "SUBMIT_PLAN",
          entityType: "PROJECT",
          entityId: project.projectId,
          actorName: submitter.fullName,
          actorRole: submitter.role,
          description: `ส่งบทคัดย่อโครงการ ${project.projectCode}: ${project.projectName}`,
        },
        tx
      );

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
            subject:
              nextCycleNumber > 1
                ? `โครงการดำเนินการต่อ (รอบที่ ${nextCycleNumber}): ${project.projectCode}`
                : `มีโครงการใหม่ส่งบทคัดย่อ: ${project.projectCode}`,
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

export async function getMyProjectDetail(projectId: string, userId: string) {
  const accessibleWhere = await buildAccessibleProjectWhere(userId);
  return loadProjectDetail(projectId, {
    scopeWhere: accessibleWhere,
    viewerUserId: userId,
  });
}

export interface SubmitDoStageInput {
  projectId: string;
  userId: string;
  note?: string;
  files: Express.Multer.File[];
}

export async function submitUserDoStage(input: SubmitDoStageInput) {
  if (!input.files || input.files.length === 0) {
    throw new HttpError(400, "กรุณาแนบไฟล์ผลงานฉบับเต็มอย่างน้อย 1 ไฟล์");
  }
  if (input.files.length > 10) {
    throw new HttpError(400, "อัปโหลดไฟล์ได้สูงสุด 10 ไฟล์ต่อครั้ง");
  }

  const allowedExts = new Set([".pdf", ".ppt", ".pptx", ".docx"]);
  for (const file of input.files) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowedExts.has(ext)) {
      throw new HttpError(
        400,
        "รองรับเฉพาะไฟล์ PDF, PPT, PPTX หรือ DOCX สำหรับส่งผลงานฉบับเต็ม"
      );
    }
    if (!file.buffer || file.size <= 0) {
      throw new HttpError(400, "ไฟล์ที่อัปโหลดต้องไม่เป็นไฟล์ว่าง");
    }
  }

  const [project, submitter] = await Promise.all([
    prisma.project.findFirst({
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
              where: { reviewStage: "STUDY" },
              orderBy: { roundNumber: "desc" },
              take: 1,
              select: { roundNumber: true },
            },
          },
        },
      },
    }),
    prisma.user.findUnique({
      where: { userId: input.userId },
      select: { userId: true, fullName: true, role: true },
    }),
  ]);

  if (!submitter) {
    throw new HttpError(401, "ไม่พบข้อมูลผู้ใช้งาน");
  }
  if (!project) {
    throw new HttpError(404, "ไม่พบข้อมูลโครงการ");
  }
  if (project.ownerId !== input.userId) {
    throw new HttpError(
      403,
      "เฉพาะผู้ดำเนินโครงการเท่านั้นที่สามารถส่งผลงานขั้น DO ได้"
    );
  }

  const cycle = project.cycles[0];
  if (!cycle) {
    throw new HttpError(400, "ไม่พบข้อมูลรอบการดำเนินงานของโครงการ");
  }
  if (cycle.currentStage !== "DO") {
    throw new HttpError(400, "โครงการนี้ไม่ได้อยู่ในขั้นตอน DO");
  }

  fs.mkdirSync(PROJECTS_UPLOAD_DIR, { recursive: true });
  const trimmedNote = (input.note ?? "").trim();

  const preparedFiles = await Promise.all(
    input.files.map(async (file) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const storedFileName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
      const absoluteFilePath = path.join(PROJECTS_UPLOAD_DIR, storedFileName);
      const storageKey = `projects/${storedFileName}`;
      const storageUrl = `/uploads/projects/${storedFileName}`;
      const checksumSha256 = crypto
        .createHash("sha256")
        .update(file.buffer)
        .digest("hex");
      const cleanOriginalName = sanitizeOriginalFilename(file.originalname);
      const fileType = resolveFileType(cleanOriginalName);

      await fs.promises.writeFile(absoluteFilePath, file.buffer);

      return {
        absoluteFilePath,
        storedFileName,
        storageKey,
        storageUrl,
        checksumSha256,
        cleanOriginalName,
        fileType,
        mimeType: file.mimetype || "application/octet-stream",
        size: file.size,
      };
    })
  );

  try {
    await prisma.$transaction(async (tx) => {
      const projectFile = await tx.projectFile.create({
        data: {
          cycleId: cycle.cycleId,
          fileStage: "DO",
          documentName: "ผลงานฉบับเต็ม (Full Report / DO)",
          description:
            trimmedNote || "ไฟล์ผลงานฉบับเต็มที่อัปโหลดในขั้นตอน DO",
        },
      });

      const requiredCount = Math.max(1, cycle.workingTeams.length);
      const nextRoundNumber = (cycle.reviewRounds[0]?.roundNumber ?? 0) + 1;

      const reviewRound = await tx.reviewRound.create({
        data: {
          cycleId: cycle.cycleId,
          versionLabel: `STUDY_v${nextRoundNumber}.0`,
          reviewStage: "STUDY",
          roundNumber: nextRoundNumber,
          reviewerCount: requiredCount,
          requiredCount,
          status: "PENDING",
          startedAt: new Date(),
        },
      });

      for (const [idx, item] of preparedFiles.entries()) {
        const fileVersion = await tx.fileVersion.create({
          data: {
            fileId: projectFile.fileId,
            versionNumber: "1.0",
            fileIndex: idx + 1,
            versionLabel: "DO_v1.0",
            fileName: item.cleanOriginalName.slice(0, 255),
            storedFileName: item.storedFileName,
            storageProvider: "LOCAL",
            storageContainer: "projects",
            storageKey: item.storageKey,
            storageUrl: item.storageUrl,
            fileType: item.fileType,
            mimeType: item.mimeType,
            fileSize: BigInt(item.size),
            checksumSha256: item.checksumSha256,
            uploadedBy: submitter.userId,
            isLatest: true,
          },
        });

        await tx.reviewRoundFile.create({
          data: {
            reviewRoundId: reviewRound.reviewRoundId,
            versionId: fileVersion.versionId,
            sortOrder: idx + 1,
          },
        });
      }

      await tx.projectCycle.update({
        where: { cycleId: cycle.cycleId },
        data: {
          currentStage: "STUDY",
          cycleStatus: "PENDING_REVIEW",
        },
      });

      await tx.statusHistory.create({
        data: {
          cycleId: cycle.cycleId,
          changedBy: submitter.userId,
          actorRole: "USER",
          oldStage: cycle.currentStage,
          newStage: "STUDY",
          oldStatus: cycle.cycleStatus,
          newStatus: "PENDING_REVIEW",
          actionLabel: "ส่งผลงานฉบับเต็ม (DO) เข้าสู่การประเมิน",
          changeReason:
            trimmedNote ||
            `ผู้ดำเนินโครงการส่งผลงานฉบับเต็ม (${preparedFiles.length} ไฟล์) เข้าสู่ขั้นตอน STUDY เพื่อให้ Working Team ประเมินผล`,
        },
      });

      for (const wt of cycle.workingTeams) {
        await tx.notification.create({
          data: {
            userId: wt.userId,
            cycleId: cycle.cycleId,
            eventKey: `DO_SUBMITTED:${reviewRound.reviewRoundId}:${wt.userId}`,
            eventType: "DO_SUBMITTED",
            recipientRole: "WORKING_TEAM",
            subject: `มีผลงานฉบับเต็มรอประเมิน (STUDY): ${project.projectCode}`,
            message: `ผู้ดำเนินโครงการ "${project.projectName}" (${project.projectCode}) ส่งผลงานฉบับเต็ม (${preparedFiles.length} ไฟล์) เรียบร้อยแล้ว กรุณาเข้าประเมินผลในขั้นตอน STUDY`,
          },
        });
      }

      await recordAuditLog(
        {
          userId: submitter.userId,
          action: "UPLOAD",
          category: "SUBMISSION",
          subType: "SUBMIT_DO",
          entityType: "PROJECT",
          entityId: project.projectId,
          actorName: submitter.fullName,
          actorRole: submitter.role,
          description: `ส่งผลงานฉบับเต็ม (DO) โครงการ ${project.projectCode} จำนวน ${preparedFiles.length} ไฟล์ เข้าสู่ขั้นตอน STUDY`,
        },
        tx
      );
    });
  } catch (err) {
    await Promise.all(
      preparedFiles.map((item) =>
        fs.promises.unlink(item.absoluteFilePath).catch(() => undefined)
      )
    );
    throw err;
  }

  return getMyProjectDetail(input.projectId, input.userId);
}
