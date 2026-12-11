import express from "express";
import {
  getDepartments,
  getEvaluationCriteria,
  getHeroBanners,
  getProgramLevels,
  getProjectTypes,
} from "./master.controller.js";

const router = express.Router();

router.get("/departments", getDepartments);
router.get("/project-types", getProjectTypes);
router.get("/evaluation-criteria", getEvaluationCriteria);
router.get("/program-levels", getProgramLevels);
router.get("/hero-banners", getHeroBanners);

export default router;
