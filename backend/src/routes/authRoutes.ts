import { Router } from "express";
import { register, login, getProfile, refreshToken } from "../controllers/authController";
import { authenticateToken } from "../middlewares/auth";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", authenticateToken, getProfile);
router.post("/refresh", authenticateToken, refreshToken);

export default router;
