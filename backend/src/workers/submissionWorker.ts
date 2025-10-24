import { Worker, Job, KeepJobs } from "bullmq";
import { queueRedis } from "../config/redis";
import logger from "../config/logger";
import judge0Service from "../services/judge0Service";
import leaderboardService from "../services/leaderboardService";
import { updateSubmissionStatus } from "../models/submissionModel";
import { addLeaderboardJob, SubmissionJobData } from "../services/queueService";

class SubmissionWorker {
  private worker: Worker;

  constructor() {
    this.worker = new Worker(
      "submission-processing",
      this.processSubmission.bind(this),
      {
        connection: queueRedis,
        concurrency: 5, // Process 5 submissions concurrently
        removeOnComplete: { count: 100 } as KeepJobs,
        removeOnFail: { count: 50 } as KeepJobs,
      }
    );

    this.setupEventHandlers();
  }

  private setupEventHandlers() {
    this.worker.on("completed", (job: Job) => {
      logger.info("Submission processing completed", { 
        jobId: job.id, 
        submissionId: job.data.submissionId 
      });
    });

    this.worker.on("failed", (job: Job | undefined, err: Error) => {
      logger.error("Submission processing failed", { 
        jobId: job?.id, 
        submissionId: job?.data?.submissionId,
        error: err.message 
      });
    });

    this.worker.on("error", (err: Error) => {
      logger.error("Submission worker error", { error: err.message });
    });
  }

  private async processSubmission(job: Job<SubmissionJobData>): Promise<void> {
    const { submissionId, userId, problemId, contestId, code, language, testCases } = job.data;
    
    try {
      logger.info("Processing submission", { submissionId, userId, problemId, language });

      // Update submission status to "Running"
      await updateSubmissionStatus(submissionId, "Running");

      const languageId = judge0Service.getLanguageId(language);
      let allTestsPassed = true;
      let totalTime = 0;
      let maxMemory = 0;
      const results: any[] = [];

      // Process each test case
      for (const testCase of testCases) {
        try {
          const submission = {
            source_code: code,
            language_id: languageId,
            stdin: testCase.input,
            expected_output: testCase.expectedOutput,
            cpu_time_limit: (testCase.timeLimit || 2000) / 1000, // Convert to seconds
            memory_limit: testCase.memoryLimit || 128000, // KB
          };

          const result = await judge0Service.submitAndWait(submission, 15000);
          const status = judge0Service.mapStatus(result.status.id);
          
          const testResult = {
            testCaseId: testCase.id,
            status,
            stdout: result.stdout,
            stderr: result.stderr,
            time: result.time ? parseFloat(result.time) : 0,
            memory: result.memory || 0,
            isHidden: testCase.isHidden,
          };

          results.push(testResult);

          // Track timing and memory
          if (result.time) totalTime += parseFloat(result.time);
          if (result.memory && result.memory > maxMemory) maxMemory = result.memory;

          // Check if test passed
          if (status !== "Accepted") {
            allTestsPassed = false;
            // For non-contest submissions, stop on first failure for faster feedback
            if (!contestId && !testCase.isHidden) {
              break;
            }
          }

        } catch (error: any) {
          logger.error("Error processing test case", { 
            submissionId, 
            testCaseId: testCase.id, 
            error: error.message 
          });
          
          results.push({
            testCaseId: testCase.id,
            status: "Internal Error",
            error: error.message,
            isHidden: testCase.isHidden,
          });
          allTestsPassed = false;
        }
      }

      // Determine final status
      let finalStatus: string;
      if (allTestsPassed) {
        finalStatus = "Accepted";
      } else {
        // Find the most relevant error status
        const errorResults = results.filter(r => r.status !== "Accepted");
        if (errorResults.length > 0) {
          finalStatus = errorResults[0].status;
        } else {
          finalStatus = "Wrong Answer";
        }
      }

      // Update submission with results
      await updateSubmissionStatus(
        submissionId,
        finalStatus as any,
        totalTime,
        maxMemory,
        {
          testResults: results,
          totalTestCases: testCases.length,
          passedTestCases: results.filter(r => r.status === "Accepted").length,
          executionTime: totalTime,
          memoryUsed: maxMemory,
        }
      );

      // Update leaderboards if submission was accepted
      if (finalStatus === "Accepted") {
        // Update global leaderboard (async)
        this.updateGlobalLeaderboard(userId);

        // Update contest leaderboard if this is a contest submission
        if (contestId) {
          await addLeaderboardJob({
            contestId,
            userId,
            problemId,
            isAccepted: true,
            submissionTime: new Date(),
          });
        }
      }

      logger.info("Submission processed successfully", { 
        submissionId, 
        finalStatus, 
        totalTime, 
        maxMemory 
      });

    } catch (error: any) {
      logger.error("Error processing submission", { 
        submissionId, 
        error: error.message 
      });

      // Update submission status to error
      await updateSubmissionStatus(
        submissionId,
        "Internal Error" as any,
        undefined,
        undefined,
        { error: error.message }
      );

      throw error;
    }
  }

  private async updateGlobalLeaderboard(userId: number) {
    try {
      // This could be optimized by caching user's solved problems count
      // For now, we'll update it based on the current submission
      // In a real implementation, you'd query the database for user's total solved problems
      const currentSolved = 1; // Placeholder - should be actual count
      await leaderboardService.updateGlobalScore(userId, currentSolved);
    } catch (error: any) {
      logger.error("Error updating global leaderboard", { userId, error: error.message });
    }
  }

  async close(): Promise<void> {
    await this.worker.close();
    logger.info("Submission worker closed");
  }
}

// Create and export worker instance
const submissionWorker = new SubmissionWorker();

export default submissionWorker;
