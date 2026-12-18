import type { NextFunction, Request, Response } from "express";
import { getPublicDashboardSummary } from "./publicDashboard.service.js";
import { searchPublicTrackingProjects } from "./publicTracking.service.js";

export async function getPublicDashboard(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawYear = req.query.fiscalYear;
    const parsedYear =
      typeof rawYear === "string" && /^\d{4}$/.test(rawYear.trim())
        ? Number.parseInt(rawYear.trim(), 10)
        : undefined;

    const data = await getPublicDashboardSummary(parsedYear);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}

export async function getPublicTracking(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawQuery = typeof req.query.q === "string" ? req.query.q : "";
    const data = await searchPublicTrackingProjects(rawQuery);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
}
