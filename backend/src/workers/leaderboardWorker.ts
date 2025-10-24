import { Worker, Job, type KeepJobs } from "bullmq";
import { queueRedis } from "../config/redis";
import logger from "../config/logger";
import leaderboardService from "../services/leaderboardService";
import { ContestLeaderboardJobData } from "../services/queueService";
import { getContestById } from "../models/contestModel";

class LeaderboardWorker {
  private worker: Worker;

  constructor() {
    this.worker = new Worker(
      "leaderboard-update",
      this.processLeaderboardUpdate.bind(this),
      {
        connection: queueRedis,
        concurrency: 10, // High concurrency for leaderboard updates
        removeOnComplete: { count: 50 } as KeepJobs,
        removeOnFail: { count: 25 } as KeepJobs,
      }
    );

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.worker.on("completed", (job: Job) => {
      logger.info("Leaderboard update completed", { 
        jobId: job.id, 
        contestId: job.data.contestId 
      });
    });

    this.worker.on("failed", (job: Job | undefined, err: Error) => {
      logger.error("Leaderboard update failed", { 
        jobId: job?.id, 
        contestId: job?.data?.contestId,
        error: err.message 
      });
    });

    this.worker.on("error", (err: Error) => {
      logger.error("Leaderboard worker error", { error: err.message });
    });
  }

  private async processLeaderboardUpdate(job: Job<ContestLeaderboardJobData>): Promise<void> {
    const { contestId, userId, problemId, isAccepted, submissionTime } = job.data;
    
    try {
      logger.info("Processing leaderboard update", { 
        contestId, 
        userId, 
        problemId, 
        isAccepted 
      });

      // Get contest details to calculate penalty
      const contest = await getContestById(contestId);
      if (!contest) {
        throw new Error(`Contest not found: ${contestId}`);
      }

      // Calculate time penalty (minutes from contest start)
      const contestStartTime = new Date(contest.start_time);
      const submissionTimeMs = new Date(submissionTime).getTime();
      const contestStartMs = contestStartTime.getTime();
      
      let penalty = 0;
      if (submissionTimeMs > contestStartMs) {
        penalty = Math.floor((submissionTimeMs - contestStartMs) / (1000 * 60)); // Minutes
      }

      // Update contest leaderboard
      if (isAccepted) {
        await leaderboardService.updateContestScore(
          contestId,
          userId,
          problemId,
          isAccepted,
          new Date(submissionTime),
          penalty
        );
      }

      logger.info("Leaderboard update processed successfully", { 
        contestId, 
        userId, 
        problemId, 
        penalty 
      });

    } catch (error: any) {
      logger.error("Error processing leaderboard update", { 
        contestId, 
        userId, 
        problemId, 
        error: error.message 
      });
      throw error;
    }
  }

  async close(): Promise<void> {
    await this.worker.close();
    logger.info("Leaderboard worker closed");
  }
}

// Create and export worker instance
const leaderboardWorker = new LeaderboardWorker();

export default leaderboardWorker;
