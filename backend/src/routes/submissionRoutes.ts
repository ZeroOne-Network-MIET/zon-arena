import { Router } from "express";
import {
  getSubmissions,
  getSubmission,
  submitCode,
  updateStatus,
  getMySubmissions,
  getStats,
} from "../controllers/submissionController";
import { authenticateToken, requireAdmin } from "../middlewares/auth";
import { validateSubmission } from "../middlewares/validation";

const router = Router();

// Public routes
router.get("/", getSubmissions);
router.get("/stats", getStats);
router.get("/:id", getSubmission);

// Authenticated routes
router.post("/", authenticateToken, submitCode);
router.get("/user/me", authenticateToken, getMySubmissions);

// Admin only routes
router.patch("/:id/status", authenticateToken, requireAdmin, updateStatus);

export default router;