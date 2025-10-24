import { Router } from "express";
import {
  getAllProblems,
  getProblem,
  addProblem,
  editProblem,
  removeProblem,
} from "../controllers/problemController";
import { authenticateToken, requireAdmin } from "../middlewares/auth";
import { validateProblemId } from "../middlewares/validation";

const router = Router();

// Public routes
router.get("/", getAllProblems);
router.get("/:id", validateProblemId, getProblem);

// Admin only routes
router.post("/", authenticateToken, requireAdmin, addProblem);
router.put("/:id", authenticateToken, requireAdmin, validateProblemId, editProblem);
router.delete("/:id", authenticateToken, requireAdmin, validateProblemId, removeProblem);

export default router;
