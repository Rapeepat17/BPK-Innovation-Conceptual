import type { NextFunction, Request, Response } from "express";
import { recordAuditLog } from "../../utils/auditLog.js";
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
    const sections = Array.isArray(req.body?.sections) ? req.body.sections : [];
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
