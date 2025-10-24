import { Router } from "express";
import {
  getContests,
  getContest,
  createNewContest,
  updateExistingContest,
  deleteExistingContest,
  joinContestHandler,
  leaveContestHandler,
  getContestLeaderboard,
  getContestParticipantsHandler,
} from "../controllers/contestController";
import { authenticateToken, requireAdmin } from "../middlewares/auth";

const router = Router();

// Public routes
router.get("/", getContests);
router.get("/:id", getContest);
router.get("/:id/leaderboard", getContestLeaderboard);
router.get("/:id/participants", getContestParticipantsHandler);

// Authenticated routes
router.post("/:id/join", authenticateToken, joinContestHandler);
router.delete("/:id/leave", authenticateToken, leaveContestHandler);

// Admin/Creator routes
router.post("/", authenticateToken, requireAdmin, createNewContest);
router.put("/:id", authenticateToken, updateExistingContest);
router.delete("/:id", authenticateToken, deleteExistingContest);

export default router;
