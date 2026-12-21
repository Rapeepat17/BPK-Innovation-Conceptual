import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../../generated/prisma/index.js";
import { recordAuditLog } from "../../utils/auditLog.js";
import {
  buildPaginationMeta,
  parsePaginationQuery,
} from "../../utils/pagination.js";
import {
  changeAdminUserRole,
  changeAdminUserStatus,
  createAdminUser,
  listAdminUsers,
  updateAdminUser,
  type CreateAdminUserInput,
  type UpdateAdminUserInput,
} from "./adminUsers.service.js";

export async function getUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const pagination = parsePaginationQuery(req.query);
    const { items, total } = await listAdminUsers(pagination);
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

export async function postUser(
  req: Request<unknown, unknown, CreateAdminUserInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await createAdminUser(req.body);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "CREATE",
      category: "ADMIN",
      subType: "ADMIN_CREATE_USER",
      entityType: "USER",
      entityId: data.userId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `สร้างบัญชีผู้ใช้ใหม่: ${data.fullName} (${data.employeeId})`,
    });
    res.status(201).json({
      success: true,
      data,
      message: "สร้างบัญชีผู้ใช้สำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function patchUser(
  req: Request<{ userId: string }, unknown, UpdateAdminUserInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await updateAdminUser(req.params.userId, req.body, req.user?.userId);
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "UPDATE",
      category: "ADMIN",
      subType: "ADMIN_UPDATE_USER",
      entityType: "USER",
      entityId: data.userId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `แก้ไขข้อมูลบัญชีผู้ใช้: ${data.fullName} (${data.employeeId})`,
    });
    res.json({
      success: true,
      data,
      message: "อัปเดตข้อมูลบัญชีผู้ใช้สำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function patchUserRole(
  req: Request<{ userId: string }, unknown, { role?: UserRole }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await changeAdminUserRole(
      req.params.userId,
      req.body.role,
      req.user?.userId
    );
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "UPDATE",
      category: "ADMIN",
      subType: "ADMIN_CHANGE_ROLE",
      entityType: "USER",
      entityId: data.userId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `เปลี่ยนบทบาทผู้ใช้ ${data.fullName} เป็น ${data.role}`,
    });
    res.json({
      success: true,
      data,
      message: "เปลี่ยนบทบาทผู้ใช้งานสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function patchUserStatus(
  req: Request<{ userId: string }, unknown, { isActive?: boolean }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await changeAdminUserStatus(
      req.params.userId,
      req.body.isActive,
      req.user?.userId
    );
    await recordAuditLog({
      userId: req.user?.userId ?? null,
      action: "UPDATE",
      category: "ADMIN",
      subType: "ADMIN_CHANGE_STATUS",
      entityType: "USER",
      entityId: data.userId,
      actorName: req.user?.fullName || "Admin",
      actorRole: "ADMIN",
      description: `${req.body.isActive ? "เปิดใช้งาน" : "ระงับ"}บัญชีผู้ใช้: ${data.fullName} (${data.employeeId})`,
    });
    res.json({
      success: true,
      data,
      message: req.body.isActive ? "เปิดใช้งานบัญชีสำเร็จ" : "ระงับบัญชีผู้ใช้สำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
