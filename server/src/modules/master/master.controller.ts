import type { Request, Response, NextFunction } from "express";
import {
  listActiveDepartments,
  listActiveEvaluationCriteria,
  listActiveProgramLevels,
  listActiveProjectTypes,
} from "./master.service.js";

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

export async function getEvaluationCriteria(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listActiveEvaluationCriteria();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getProgramLevels(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await listActiveProgramLevels();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
