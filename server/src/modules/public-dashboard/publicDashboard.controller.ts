import type { NextFunction, Request, Response } from "express";
import { getPublicDashboardSummary } from "./publicDashboard.service.js";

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
