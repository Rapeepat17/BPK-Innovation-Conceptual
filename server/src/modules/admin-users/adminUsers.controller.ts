import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../../generated/prisma/index.js";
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
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listAdminUsers();
    res.json({ success: true, data });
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
    res.json({
      success: true,
      data,
      message: req.body.isActive ? "เปิดใช้งานบัญชีสำเร็จ" : "ระงับบัญชีผู้ใช้สำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
