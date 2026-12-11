import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  deleteHeroBanner,
  getHeroBanners,
  patchHeroBanner,
  postHeroBanner,
} from "./adminHeroBanners.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getHeroBanners);
router.post("/", postHeroBanner);
router.patch("/:bannerId", patchHeroBanner);
router.delete("/:bannerId", deleteHeroBanner);

export default router;
