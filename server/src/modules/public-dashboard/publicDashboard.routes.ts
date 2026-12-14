import express from "express";
import { getPublicDashboard } from "./publicDashboard.controller.js";

const router = express.Router();

router.get("/dashboard", getPublicDashboard);

export default router;
