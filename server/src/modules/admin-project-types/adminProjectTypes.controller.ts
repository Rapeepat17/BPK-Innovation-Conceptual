import type { Request, Response, NextFunction } from "express";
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
    res.json({
      success: true,
      data,
      message: "ลบประเภทโครงการสำเร็จ",
    });
  } catch (error) {
    next(error);
  }
}
