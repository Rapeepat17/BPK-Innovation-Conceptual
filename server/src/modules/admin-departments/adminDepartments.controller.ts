import type { Request, Response, NextFunction } from "express";
import { recordAuditLog } from "../../utils/auditLog.js";
import {
  createDepartment,
  listActiveDepartments,
  removeDepartment,
} from "./adminDepartments.service.js";

export async function getDepartments(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listActiveDepartments();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postDepartment(
  req: Request<unknown, unknown, { departmentName?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await createDepartment(req.body.departmentName);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "CREATE",
      category: "ADMIN",
      subType: "ADMIN_CREATE_DEPARTMENT",
      entityType: "DEPARTMENT",
      entityId: String(data.departmentId),
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `เพิ่มหน่วยงาน/แผนก: ${data.departmentName}`,
    });
    res.status(201).json({
      success: true,
      data,
      message: "เพิ่มแผนกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function deleteDepartment(
  req: Request<{ departmentId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await removeDepartment(req.params.departmentId);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "DELETE",
      category: "ADMIN",
      subType: "ADMIN_DELETE_DEPARTMENT",
      entityType: "DEPARTMENT",
      entityId: req.params.departmentId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `ลบ/ปิดใช้งานหน่วยงาน/แผนก (ID: ${req.params.departmentId})`,
    });
    res.json({
      success: true,
      data,
      message: "ลบแผนกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
