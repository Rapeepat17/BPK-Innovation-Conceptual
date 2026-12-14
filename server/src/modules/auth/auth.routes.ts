import express from "express";
import { authenticate } from "../../middleware/authMiddleware.js";
import {
  getAuthPasswordHint,
  getMe,
  patchPassword,
  patchProfile,
  patchUsername,
  postLogin,
  postLogout,
  postRegister,
} from "./auth.controller.js";

const router = express.Router();

router.post("/register", postRegister);
router.post("/login", postLogin);
router.post("/logout", authenticate, postLogout);
router.get("/password-hint", getAuthPasswordHint);
router.get("/me", authenticate, getMe);
router.patch("/profile", authenticate, patchProfile);
router.patch("/password", authenticate, patchPassword);
router.patch("/username", authenticate, patchUsername);

export default router;
