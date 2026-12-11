import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  deleteProjectType,
  getProjectTypes,
  postProjectType,
} from "./adminProjectTypes.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getProjectTypes);
router.post("/", postProjectType);
router.delete("/:projectTypeId", deleteProjectType);

export default router;
