import express from "express";
import multer from "multer";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  getAiStatus,
  getMyProjectById,
  getMyProjects,
  postAnalyzeConsistency,
  postExtractAbstract,
  postSubmitProject,
} from "./userProjects.controller.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB
  },
});

router.use(authenticate, authorize("USER", "ADMIN", "WORKING_TEAM"));

router.get("/ai-status", getAiStatus);
router.get("/", getMyProjects);
router.get("/:projectId", getMyProjectById);
router.post("/extract-abstract", upload.single("file"), postExtractAbstract);
router.post("/analyze-consistency", postAnalyzeConsistency);
router.post("/", upload.single("file"), postSubmitProject);

export default router;
