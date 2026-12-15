import type { NextFunction, Request, Response } from "express";
import {
  getAssignedProjectDetail,
  getStudyEvaluationSetup,
  listAssignedProjects,
  listManagedProjects,
  listReviewHistory,
  submitPlanReview,
  submitStudyReview,
  type StudyPageCommentInput,
  type StudyScoreInput,
} from "./workingTeam.service.js";

function parseJsonField<T>(raw: unknown, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getEvaluationSetup(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getStudyEvaluationSetup();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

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

export async function getReviewHistory(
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

    const data = await listReviewHistory(userId);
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
      decision: (req.body?.decision ?? "PASS") as "PASS" | "REVISION",
      comment: req.body?.comment ?? "",
      file: req.file,
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function postStudyReview(
  req: Request<
    { projectId: string },
    unknown,
    {
      decision?: "PASS" | "REVISION";
      comment?: string;
      pageComments?: string;
      scores?: string;
      assessedLevel?: string;
      assessedProjectTypeId?: string;
    }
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

    const files = Array.isArray(req.files) ? req.files : [];
    const pageComments = parseJsonField<StudyPageCommentInput[]>(
      req.body?.pageComments,
      []
    );
    const scores = parseJsonField<StudyScoreInput[]>(req.body?.scores, []);
    const parsedProjectTypeId = Number(req.body?.assessedProjectTypeId);
    const assessedProjectTypeId =
      Number.isInteger(parsedProjectTypeId) && parsedProjectTypeId > 0
        ? parsedProjectTypeId
        : undefined;

    const data = await submitStudyReview({
      projectId: req.params.projectId,
      reviewerId: userId,
      decision: (req.body?.decision ?? "PASS") as "PASS" | "REVISION",
      comment: req.body?.comment ?? "",
      pageComments,
      scores,
      assessedLevel: req.body?.assessedLevel,
      assessedProjectTypeId,
      files,
    });

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
