import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  getUsers,
  patchUser,
  patchUserRole,
  patchUserStatus,
  postUser,
} from "./adminUsers.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getUsers);
router.post("/", postUser);
router.patch("/:userId", patchUser);
router.patch("/:userId/role", patchUserRole);
router.patch("/:userId/status", patchUserStatus);

export default router;
