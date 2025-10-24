import { Queue, Worker, Job } from "bullmq";
import { queueRedis } from "../config/redis";
import logger from "../config/logger";

export interface SubmissionJobData {
  submissionId: number;
  userId: number;
  problemId: number;
  contestId?: string;
  code: string;
  language: string;
  testCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    isHidden: boolean;
    timeLimit?: number;
    memoryLimit?: number;
  }>;
}

export interface ContestLeaderboardJobData {
  contestId: string;
  userId: number;
  problemId: number;
  isAccepted: boolean;
  submissionTime: Date;
}

// Submission processing queue
export const submissionQueue = new Queue("submission-processing", {
  connection: queueRedis,
  defaultJobOptions: {
    removeOnComplete: 100,
    removeOnFail: 50,
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 2000,
    },
  },
});

// Contest leaderboard update queue
export const leaderboardQueue = new Queue("leaderboard-update", {
  connection: queueRedis,
  defaultJobOptions: {
    removeOnComplete: 50,
    removeOnFail: 25,
    attempts: 2,
    backoff: {
      type: "fixed",
      delay: 1000,
    },
  },
});

// Add submission to processing queue
export const addSubmissionJob = async (data: SubmissionJobData): Promise<Job> => {
  const job = await submissionQueue.add("process-submission", data, {
    priority: data.contestId ? 10 : 5, // Higher priority for contest submissions
  });
  
  logger.info("Submission job added to queue", { 
    jobId: job.id, 
    submissionId: data.submissionId 
  });
  
  return job;
};

// Add leaderboard update job
export const addLeaderboardJob = async (data: ContestLeaderboardJobData): Promise<Job> => {
  const job = await leaderboardQueue.add("update-leaderboard", data, {
    priority: 15, // High priority for leaderboard updates
  });
  
  logger.info("Leaderboard job added to queue", { 
    jobId: job.id, 
    contestId: data.contestId 
  });
  
  return job;
};

// Get queue statistics
export const getQueueStats = async () => {
  const submissionStats = {
    waiting: await submissionQueue.getWaiting(),
    active: await submissionQueue.getActive(),
    completed: await submissionQueue.getCompleted(),
    failed: await submissionQueue.getFailed(),
  };

  const leaderboardStats = {
    waiting: await leaderboardQueue.getWaiting(),
    active: await leaderboardQueue.getActive(),
    completed: await leaderboardQueue.getCompleted(),
    failed: await leaderboardQueue.getFailed(),
  };

  return {
    submission: {
      waiting: submissionStats.waiting.length,
      active: submissionStats.active.length,
      completed: submissionStats.completed.length,
      failed: submissionStats.failed.length,
    },
    leaderboard: {
      waiting: leaderboardStats.waiting.length,
      active: leaderboardStats.active.length,
      completed: leaderboardStats.completed.length,
      failed: leaderboardStats.failed.length,
    },
  };
};

// Clean up old jobs
export const cleanupQueues = async () => {
  await submissionQueue.clean(24 * 60 * 60 * 1000, 100, "completed"); // 24 hours
  await submissionQueue.clean(7 * 24 * 60 * 60 * 1000, 50, "failed"); // 7 days
  
  await leaderboardQueue.clean(24 * 60 * 60 * 1000, 50, "completed");
  await leaderboardQueue.clean(7 * 24 * 60 * 60 * 1000, 25, "failed");
  
  logger.info("Queue cleanup completed");
};

// Graceful shutdown
export const closeQueues = async () => {
  await submissionQueue.close();
  await leaderboardQueue.close();
  logger.info("Queues closed");
};
