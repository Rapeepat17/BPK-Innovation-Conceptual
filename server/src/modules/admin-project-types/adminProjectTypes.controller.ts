import type { Request, Response, NextFunction } from "express";
import { recordAuditLog } from "../../utils/auditLog.js";
import {
  createProjectType,
  listActiveProjectTypes,
  removeProjectType,
} from "./adminProjectTypes.service.js";

export async function getProjectTypes(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listActiveProjectTypes();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postProjectType(
  req: Request<unknown, unknown, { typeName?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await createProjectType(req.body.typeName);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "CREATE",
      category: "ADMIN",
      subType: "ADMIN_CREATE_PROJECT_TYPE",
      entityType: "PROJECT_TYPE",
      entityId: String(data.projectTypeId),
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `เพิ่มประเภทโครงการ: ${data.typeName}`,
    });
    res.status(201).json({
      success: true,
      data,
      message: "เพิ่มประเภทโครงการสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteProjectType(
  req: Request<{ projectTypeId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await removeProjectType(req.params.projectTypeId);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "DELETE",
      category: "ADMIN",
      subType: "ADMIN_DELETE_PROJECT_TYPE",
      entityType: "PROJECT_TYPE",
      entityId: req.params.projectTypeId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `ลบ/ปิดใช้งานประเภทโครงการ (ID: ${req.params.projectTypeId})`,
    });
    res.json({
      success: true,
      data,
      message: "ลบประเภทโครงการสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
