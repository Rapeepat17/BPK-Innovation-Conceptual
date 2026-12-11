import express from "express";
import {
  getDepartments,
  getEvaluationCriteria,
  getProgramLevels,
  getProjectTypes,
} from "./master.controller.js";

const router = express.Router();

router.get("/departments", getDepartments);
router.get("/project-types", getProjectTypes);
router.get("/evaluation-criteria", getEvaluationCriteria);
router.get("/program-levels", getProgramLevels);

export default router;
