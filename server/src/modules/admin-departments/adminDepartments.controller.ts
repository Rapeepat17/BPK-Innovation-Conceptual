import type { Request, Response, NextFunction } from "express";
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
    res.json({
      success: true,
      data,
      message: "ลบแผนกสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
