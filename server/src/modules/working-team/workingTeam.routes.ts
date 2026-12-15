import express from "express";
import multer from "multer";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  getAssignedProjectById,
  getAssignedProjects,
  getManagedProjects,
  postPlanReview,
} from "./workingTeam.controller.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
});

router.use(authenticate, authorize("WORKING_TEAM"));

router.get("/projects", getManagedProjects);
router.get("/assigned", getAssignedProjects);
router.get("/assigned/:projectId", getAssignedProjectById);
router.post(
  "/assigned/:projectId/plan-review",
  upload.single("file"),
  postPlanReview
);

export default router;
