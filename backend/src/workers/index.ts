import dotenv from "dotenv";
import submissionWorker from "./submissionWorker";
import leaderboardWorker from "./leaderboardWorker";
import logger from "../config/logger";

// Load environment variables
dotenv.config();

logger.info("Starting ZON Arena Workers...");

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}, shutting down workers gracefully...`);
  
  try {
    await submissionWorker.close();
    await leaderboardWorker.close();
    logger.info("All workers closed successfully");
    process.exit(0);
  } catch (error) {
    logger.error("Error during worker shutdown", { error });
    process.exit(1);
  }
};

// Handle shutdown signals
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception", { error });
  gracefulShutdown("uncaughtException");
});

process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection", { reason, promise });
  gracefulShutdown("unhandledRejection");
});

logger.info("✅ ZON Arena Workers started successfully");
logger.info("Workers are now processing jobs from the queue...");

// Keep the process alive
setInterval(() => {
  // Optional: Add health check or metrics here
}, 30000);
