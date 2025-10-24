import { Router } from "express";
import {
  createTestCaseForProblem,
  updateTestCaseForProblem,
  deleteTestCaseForProblem,
  getTestCasesForProblem,
  createNewTag,
  updateExistingTag,
  deleteExistingTag,
  getTags,
  addTagToProblemHandler,
  removeTagFromProblemHandler,
  getSystemStats,
  cleanupSystem,
  getJudge0Info,
  clearContestLeaderboard,
} from "../controllers/adminController";
import { authenticateToken, requireAdmin } from "../middlewares/auth";

const router = Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// Test Case Management
router.post("/problems/:problemId/testcases", createTestCaseForProblem);
router.get("/problems/:problemId/testcases", getTestCasesForProblem);
router.put("/testcases/:id", updateTestCaseForProblem);
router.delete("/testcases/:id", deleteTestCaseForProblem);

// Tag Management
router.get("/tags", getTags);
router.post("/tags", createNewTag);
router.put("/tags/:id", updateExistingTag);
router.delete("/tags/:id", deleteExistingTag);
router.post("/problems/:problemId/tags/:tagId", addTagToProblemHandler);
router.delete("/problems/:problemId/tags/:tagId", removeTagFromProblemHandler);

// System Management
router.get("/system/stats", getSystemStats);
router.post("/system/cleanup", cleanupSystem);
router.get("/system/judge0", getJudge0Info);

// Contest Management
router.delete("/contests/:contestId/leaderboard", clearContestLeaderboard);

export default router;
