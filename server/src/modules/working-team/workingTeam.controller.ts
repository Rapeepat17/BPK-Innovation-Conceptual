import type { NextFunction, Request, Response } from "express";
import {
  getAssignedProjectDetail,
  listAssignedProjects,
  listManagedProjects,
  submitPlanReview,
} from "./workingTeam.service.js";

export async function getManagedProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const data = await listManagedProjects(userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAssignedProjects(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const data = await listAssignedProjects(userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getAssignedProjectById(
  req: Request<{ projectId: string }>,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const data = await getAssignedProjectDetail(req.params.projectId, userId);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postPlanReview(
  req: Request<
    { projectId: string },
    unknown,
    { decision?: "PASS" | "REVISION"; comment?: string }
  >,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: "Unauthorized" });
      return;
    }

    const data = await submitPlanReview({
      projectId: req.params.projectId,
      reviewerId: userId,
      decision: req.body.decision === "PASS" ? "PASS" : "REVISION",
      comment: req.body.comment ?? "",
      file: req.file,
    });

    res.json({
      success: true,
      data,
      message:
        req.body.decision === "PASS"
          ? "อนุมัติแผนงานเรียบร้อยแล้ว"
          : "ส่งกลับแผนงานให้ผู้ดำเนินโครงการแก้ไขเรียบร้อยแล้ว",
    });
  } catch (error) {
    next(error);
  }
}
