import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { requestLogger } from "./middlewares/logger";
import { corsMiddleware } from "./middlewares/cors";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";
import authRoutes from "./routes/authRoutes";
import problemRoutes from "./routes/problemRoutes";
import submissionRoutes from "./routes/submissionRoutes";
import userRoutes from "./routes/userRoutes";
import contestRoutes from "./routes/contestRoutes";
import adminRoutes from "./routes/adminRoutes";
import "./config/redis"; // Initialize Redis connection
import "./workers/submissionWorker"; // Initialize workers
import "./workers/leaderboardWorker";

const app = express();

// Basic middlewares
app.use(requestLogger);
app.use(corsMiddleware);
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    success: true, 
    message: "ZON Arena Backend is running!",
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/problems", problemRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/users", userRoutes);
app.use("/api/contests", contestRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

export default app;
