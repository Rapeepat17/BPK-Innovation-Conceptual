import express from "express";
import prisma from "../config/prisma.js";

const router = express.Router();

router.get("/departments", async (req, res, next) => {
  try {
    const data = await prisma.department.findMany({
      where: { isActive: true },
      orderBy: { departmentId: "asc" },
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.get("/project-types", async (req, res, next) => {
  try {
    const data = await prisma.projectType.findMany({
      where: { isActive: true },
      orderBy: { projectTypeId: "asc" },
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

router.get("/evaluation-criteria", async (req, res, next) => {
  try {
    const data = await prisma.evaluationCriterion.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

export default router;
