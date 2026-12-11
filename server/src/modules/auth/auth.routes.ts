import express from "express";
import { authenticate } from "../../middleware/authMiddleware.js";
import {
  getAuthPasswordHint,
  getMe,
  patchPassword,
  patchProfile,
  postLogin,
  postRegister,
} from "./auth.controller.js";

const router = express.Router();

router.post("/register", postRegister);
router.post("/login", postLogin);
router.get("/password-hint", getAuthPasswordHint);
router.get("/me", authenticate, getMe);
router.patch("/profile", authenticate, patchProfile);
router.patch("/password", authenticate, patchPassword);

export default router;
