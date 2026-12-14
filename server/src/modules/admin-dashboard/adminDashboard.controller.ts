import type { NextFunction, Request, Response } from "express";
import { getAdminDashboardSummary } from "./adminDashboard.service.js";

export async function getAdminDashboard(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const rawYear = req.query.fiscalYear;
    let fiscalYear: number | undefined;
    if (typeof rawYear === "string" && rawYear.trim() !== "") {
      const parsed = Number(rawYear);
      if (Number.isInteger(parsed) && parsed >= 2000) {
        fiscalYear = parsed;
      }
    }

    const data = await getAdminDashboardSummary(fiscalYear);
    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}
