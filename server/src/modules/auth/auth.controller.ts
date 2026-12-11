import type { Request, Response, NextFunction } from "express";
import {
  getPasswordHint,
  loginUser,
  registerUser,
  type LoginInput,
  type RegisterInput,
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
