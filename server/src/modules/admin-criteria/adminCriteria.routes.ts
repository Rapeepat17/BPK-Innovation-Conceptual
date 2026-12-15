import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  getCriteria,
  postResetCriteria,
  putCriteria,
} from "./adminCriteria.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getCriteria);
router.put("/", putCriteria);
router.post("/reset", postResetCriteria);

export default router;
