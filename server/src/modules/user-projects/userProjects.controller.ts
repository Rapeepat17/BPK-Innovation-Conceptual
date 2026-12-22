import type { Request, Response, NextFunction } from "express";
import prisma from "../../config/prisma.js";
import { HttpError } from "../../utils/httpError.js";
import {
  buildPaginationMeta,
  parsePaginationQuery,
} from "../../utils/pagination.js";
import {
  analyzeProjectConsistency,
  extractAndAnalyzeAbstract,
  extractTextFromUploadedFile,
  getOpenRouterStatus,
  type ConsistencyAnalyzeInput,
} from "./abstractAi.service.js";
import {
  getMyProjectDetail,
  listMyProjects,
  resubmitUserPlanStage,
  submitUserDoStage,
  submitUserProject,
  type SubmitAiMetaInput,
  type SubmitMemberInput,
} from "./userProjects.service.js";

export function getAiStatus(_req: Request, res: Response): void {
  res.json({
    success: true,
    data: getOpenRouterStatus(),
  });
}

export async function postExtractAbstract(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.file) {
      throw new HttpError(400, "กรุณาอัปโหลดไฟล์บทคัดย่อ (.pdf, .docx, .doc)");
    }

    const [rawText, projectTypes, departments] = await Promise.all([
      extractTextFromUploadedFile(
        req.file.buffer,
        req.file.mimetype,
        req.file.originalname
      ),
      prisma.projectType.findMany({
        where: { isActive: true },
        select: { typeName: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.department.findMany({
        where: { isActive: true },
        select: { departmentName: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);

    const result = await extractAndAnalyzeAbstract(
      rawText,
      projectTypes.map((pt) => pt.typeName),
      departments.map((d) => d.departmentName)
    );

    res.json({
      success: true,
      data: {
        ...result,
        fileName: req.file.originalname,
        fileSize: req.file.size,
      },
      message: "วิเคราะห์ไฟล์บทคัดย่อสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function postAnalyzeConsistency(
  req: Request<unknown, unknown, ConsistencyAnalyzeInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await analyzeProjectConsistency({
      projectName: String(req.body.projectName ?? ""),
      projectTypeName: req.body.projectTypeName,
      departmentName: req.body.departmentName,
      objectives: String(req.body.objectives ?? ""),
      expectedOutcomes: String(req.body.expectedOutcomes ?? ""),
      planSummary: req.body.planSummary,
    });

    res.json({
      success: true,
      data: result,
      message: "ตรวจสอบความสอดคล้องสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

function parseJsonField<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getMyProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    const pagination = parsePaginationQuery(req.query);
    const { items, total } = await listMyProjects(req.user.userId, pagination);
    res.json({
      success: true,
      data: items,
      ...(pagination.enabled
        ? { pagination: buildPaginationMeta(total, pagination.page, pagination.limit) }
        : {}),
    });
  } catch (error) {
    next(error);
  }
}

export async function getMyProjectById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    const projectId = String(req.params.projectId ?? "");
    const project = await getMyProjectDetail(projectId, req.user.userId);
    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
}

export async function postSubmitProject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    if (!req.file) {
      throw new HttpError(400, "กรุณาอัปโหลดไฟล์บทคัดย่อโครงการ");
    }

    const body = req.body as Record<string, unknown>;
    const members = parseJsonField<SubmitMemberInput[]>(body.members, []);
    const aiMeta = parseJsonField<SubmitAiMetaInput | undefined>(
      body.aiMeta,
      undefined
    );
    const aiConfirmed =
      body.aiConfirmed === true || body.aiConfirmed === "true";

    const parsedTypeId = Number(body.projectTypeId);
    const continueProjectId =
      typeof body.continueProjectId === "string" &&
      body.continueProjectId.trim()
        ? body.continueProjectId.trim()
        : undefined;

    const created = await submitUserProject({
      userId: req.user.userId,
      continueProjectId,
      projectName: String(body.projectName ?? ""),
      projectTypeId:
        Number.isInteger(parsedTypeId) && parsedTypeId > 0
          ? parsedTypeId
          : undefined,
      departmentId: Number(body.departmentId),
      contactPhone: String(body.contactPhone ?? ""),
      objectives: String(body.objectives ?? ""),
      expectedOutcomes: String(body.expectedOutcomes ?? ""),
      planSummary:
        typeof body.planSummary === "string" ? body.planSummary : undefined,
      abstractText:
        typeof body.abstractText === "string" ? body.abstractText : undefined,
      aiConfirmed,
      members: Array.isArray(members) ? members : [],
      aiMeta,
      file: req.file,
    });

    res.status(201).json({
      success: true,
      data: created,
      message: "ส่งแผนงานและบทคัดย่อโครงการสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function postSubmitDoStage(
  req: Request<{ projectId: string }, unknown, { note?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      throw new HttpError(
        400,
        "กรุณาแนบไฟล์ผลงานฉบับเต็มอย่างน้อย 1 ไฟล์ (PDF, PPT, PPTX หรือ DOCX)"
      );
    }

    const updated = await submitUserDoStage({
      projectId: req.params.projectId,
      userId: req.user.userId,
      note: req.body?.note,
      files,
    });

    res.json({
      success: true,
      data: updated,
      message: "ส่งผลงานฉบับเต็มเข้าสู่ขั้นตอน STUDY เรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}

export async function postResubmitPlanStage(
  req: Request<{ projectId: string }, unknown, { note?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
    }
    if (!req.file) {
      throw new HttpError(
        400,
        "กรุณาแนบไฟล์แผนงาน/บทคัดย่อฉบับแก้ไข (.pdf, .docx หรือ .doc)"
      );
    }

    const updated = await resubmitUserPlanStage({
      projectId: req.params.projectId,
      userId: req.user.userId,
      note: req.body?.note,
      file: req.file,
    });

    res.json({
      success: true,
      data: updated,
      message: "ส่งแผนงานฉบับแก้ไขเรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}
