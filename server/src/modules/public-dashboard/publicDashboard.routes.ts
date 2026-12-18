import express from "express";
import {
  getPublicDashboard,
  getPublicTracking,
} from "./publicDashboard.controller.js";

const router = express.Router();

router.get("/dashboard", getPublicDashboard);
router.get("/tracking", getPublicTracking);

export default router;
