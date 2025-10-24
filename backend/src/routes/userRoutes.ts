import { Router } from "express";
import {
  getUsers,
  getUser,
  getUserByName,
  registerUser,
  getUserStatistics,
  fetchLeaderboard,
} from "../controllers/userController";
import { validateUser } from "../middlewares/validation";
import { authenticateToken, requireAdmin } from "../middlewares/auth";

const router = Router();

// Public routes
router.get("/", getUsers);
router.get("/leaderboard", fetchLeaderboard);
router.get("/:id", getUser);
router.get("/:id/stats", getUserStatistics);
router.get("/username/:username", getUserByName);

// Admin only routes
router.post("/", authenticateToken, requireAdmin, validateUser, registerUser);

export default router;
