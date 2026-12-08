import express, { type Request, type Response, type NextFunction } from "express";
import prisma from "../config/prisma.js";

const router = express.Router();

router.get(
  "/departments",
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await prisma.department.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { departmentId: "asc" }],
      });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/project-types",
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await prisma.projectType.findMany({
        where: { isActive: true },
        orderBy: [{ sortOrder: "asc" }, { projectTypeId: "asc" }],
      });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/evaluation-criteria",
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await prisma.evaluationCriterion.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

router.get(
  "/program-levels",
  async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await prisma.programLevelConfig.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      });
      res.json({ success: true, data });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
