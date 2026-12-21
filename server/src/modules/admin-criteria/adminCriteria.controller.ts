import type { NextFunction, Request, Response } from "express";
import { recordAuditLog } from "../../utils/auditLog.js";
import { HttpError } from "../../utils/httpError.js";
import {
  listEvaluationCriteria,
  resetEvaluationCriteria,
  saveEvaluationCriteria,
  type CriterionSectionDto,
} from "./adminCriteria.service.js";

export async function getCriteria(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listEvaluationCriteria();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function putCriteria(
  req: Request<unknown, unknown, { sections?: CriterionSectionDto[] }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!Array.isArray(req.body?.sections) || req.body.sections.length === 0) {
      throw new HttpError(400, "กรุณาระบุข้อมูลเกณฑ์การประเมินอย่างน้อย 1 หัวข้อ");
    }
    const sections = req.body.sections;
    for (const sec of sections) {
      if (!sec || typeof sec.criterionName !== "string" || !sec.criterionName.trim()) {
        throw new HttpError(400, "ชื่อหมวดหมู่เกณฑ์การประเมินต้องไม่เป็นค่าว่าง");
      }
      if (!Array.isArray(sec.items)) {
        throw new HttpError(400, "รายการเกณฑ์ย่อยในแต่ละหมวดหมู่ไม่ถูกต้อง");
      }
      for (const item of sec.items) {
        if (!item || typeof item.criterionName !== "string" || !item.criterionName.trim()) {
          throw new HttpError(400, "ชื่อเกณฑ์การประเมินต้องไม่เป็นค่าว่าง");
        }
        const maxScoreNum = Number(item.maxScore);
        if (!Number.isFinite(maxScoreNum) || maxScoreNum < 0 || maxScoreNum > 9999.99) {
          throw new HttpError(400, "คะแนนเต็มของเกณฑ์ประเมินต้องอยู่ระหว่าง 0 ถึง 9999.99");
        }
      }
    }
    const data = await saveEvaluationCriteria(sections);

    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "UPDATE",
      category: "ADMIN",
      subType: "ADMIN_UPDATE_CRITERIA",
      entityType: "EVALUATION_CRITERIA",
      entityId: "CRITERIA_CONFIG",
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `อัปเดตเกณฑ์การประเมิน (${data.length} หัวข้อ)`,
    });

    res.json({
      success: true,
      data,
      message: "บันทึกเกณฑ์การประเมินเรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}

export async function postResetCriteria(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await resetEvaluationCriteria();

    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "UPDATE",
      category: "ADMIN",
      subType: "ADMIN_RESET_CRITERIA",
      entityType: "EVALUATION_CRITERIA",
      entityId: "CRITERIA_CONFIG",
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: "รีเซ็ตเกณฑ์การประเมินกลับเป็นค่าเริ่มต้น",
    });

    res.json({
      success: true,
      data,
      message: "รีเซ็ตเกณฑ์การประเมินเป็นค่าเริ่มต้นเรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}
