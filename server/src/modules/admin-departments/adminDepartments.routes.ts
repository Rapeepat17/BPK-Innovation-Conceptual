import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  deleteDepartment,
  getDepartments,
  postDepartment,
} from "./adminDepartments.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getDepartments);
router.post("/", postDepartment);
router.delete("/:departmentId", deleteDepartment);

export default router;
