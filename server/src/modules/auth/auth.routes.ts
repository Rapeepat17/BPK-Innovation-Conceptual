import express from "express";
import { authenticate } from "../../middleware/authMiddleware.js";
import {
  getAuthPasswordHint,
  getMe,
  postLogin,
  postRegister,
} from "./auth.controller.js";

const router = express.Router();

router.post("/register", postRegister);
router.post("/login", postLogin);
router.get("/password-hint", getAuthPasswordHint);
router.get("/me", authenticate, getMe);

export default router;
