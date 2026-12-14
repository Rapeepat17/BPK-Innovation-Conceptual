import type { Request, Response, NextFunction } from "express";
import {
  changeUserPassword,
  getPasswordHint,
  loginUser,
  logoutUser,
  registerUser,
  updateUserProfile,
  updateUserUsername,
  type ChangePasswordInput,
  type LoginInput,
  type RegisterInput,
  type UpdateProfileInput,
} from "./auth.service.js";

export async function postRegister(
  req: Request<unknown, unknown, RegisterInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await registerUser(req.body, {
      ipAddress: req.ip || null,
      userAgent: req.get("user-agent") || null,
    });
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postLogin(
  req: Request<unknown, unknown, LoginInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await loginUser(req.body, {
      ipAddress: req.ip || null,
      userAgent: req.get("user-agent") || null,
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postLogout(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (userId) {
      await logoutUser(userId);
    }
    res.json({ success: true, message: "ออกจากระบบสำเร็จ" });
  } catch (error) {
    next(error);
  }
}

export async function getAuthPasswordHint(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getPasswordHint(String(req.query.employeeId || ""));
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export function getMe(req: Request, res: Response): void {
  res.json({ success: true, data: req.user });
}

export async function patchProfile(
  req: Request<unknown, unknown, UpdateProfileInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const data = await updateUserProfile(userId, req.body);
    res.json({
      success: true,
      message: "อัปเดตข้อมูลโปรไฟล์สำเร็จ",
      data,
    });
  } catch (error) {
    next(error);
  }
}

export async function patchPassword(
  req: Request<unknown, unknown, ChangePasswordInput>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    await changeUserPassword(userId, req.body);
    res.json({
      success: true,
      message: "เปลี่ยนรหัสผ่านสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}

export async function patchUsername(
  req: Request<unknown, unknown, { username?: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const data = await updateUserUsername(userId, req.body.username);
    res.json({
      success: true,
      message: "อัปเดต Username สำเร็จ",
      data,
    });
  } catch (error) {
    next(error);
  }
}
