import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import { getAdminDashboard } from "./adminDashboard.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getAdminDashboard);

export default router;
