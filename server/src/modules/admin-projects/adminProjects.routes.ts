import express from "express";
import { authenticate, authorize } from "../../middleware/authMiddleware.js";
import {
  getAdminProjectById,
  getAdminProjectEligibleOwners,
  getAdminProjects,
  getWorkingTeamCandidates,
  patchAdminProjectOwner,
  postAssignWorkingTeam,
  postCloseAdminProject,
  postReturnProjectRevision,
} from "./adminProjects.controller.js";

const router = express.Router();

router.use(authenticate, authorize("ADMIN"));

router.get("/", getAdminProjects);
router.get("/working-teams", getWorkingTeamCandidates);
router.get("/:projectId", getAdminProjectById);
router.get("/:projectId/eligible-owners", getAdminProjectEligibleOwners);
router.patch("/:projectId/owner", patchAdminProjectOwner);
router.post("/:projectId/assign-working-team", postAssignWorkingTeam);
router.post("/:projectId/return-revision", postReturnProjectRevision);
router.post("/:projectId/close", postCloseAdminProject);

export default router;
