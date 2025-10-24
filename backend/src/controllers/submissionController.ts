import { Request, Response } from "express";
import {
  getAllSubmissions,
  getSubmissionById,
  getSubmissionsByUser,
  getSubmissionsByProblem,
  createSubmission,
  updateSubmissionStatus,
  getSubmissionStats,
  SubmissionStatus,
} from "../models/submissionModel";
import { getTestCasesByProblem } from "../models/testCaseModel";
import { addSubmissionJob } from "../services/queueService";
import { sendSuccess, sendError, sendCreated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";
import logger from "../config/logger";

export const getSubmissions = async (req: Request, res: Response) => {
  try {
    const { userId, problemId } = req.query;

    let submissions;
    if (userId) {
      submissions = await getSubmissionsByUser(Number(userId));
    } else if (problemId) {
      submissions = await getSubmissionsByProblem(Number(problemId));
    } else {
      submissions = await getAllSubmissions();
    }

    sendSuccess(res, submissions, "Submissions fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch submissions");
  }
};

export const getSubmission = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const submission = await getSubmissionById(Number(id));

    if (!submission) {
      return sendError(res, "Submission not found", 404);
    }

    sendSuccess(res, submission, "Submission fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch submission");
  }
};

export const submitCode = async (req: AuthRequest, res: Response) => {
  try {
    const { problem_id, code, language, contest_id } = req.body;

    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    if (!problem_id || !code || !language) {
      return sendError(res, "Problem ID, code, and language are required", 400);
    }

    const validLanguages = ["python", "javascript", "java", "cpp", "c", "python3"];
    if (!validLanguages.includes(language.toLowerCase())) {
      return sendError(res, `Invalid language. Allowed: ${validLanguages.join(", ")}`, 400);
    }

    // Get test cases for the problem
    const testCases = await getTestCasesByProblem(Number(problem_id), true); // Include hidden test cases
    
    if (testCases.length === 0) {
      return sendError(res, "No test cases found for this problem", 400);
    }

    // Create submission record
    const newSubmission = await createSubmission(
      req.user.id,
      Number(problem_id),
      code,
      language.toLowerCase(),
      contest_id
    );

    // Add submission to processing queue
    await addSubmissionJob({
      submissionId: newSubmission.id,
      userId: req.user.id,
      problemId: Number(problem_id),
      contestId: contest_id,
      code,
      language: language.toLowerCase(),
      testCases: testCases.map(tc => ({
        id: tc.id,
        input: tc.input,
        expectedOutput: tc.expected_output,
        isHidden: tc.is_hidden,
        ...(tc.time_limit !== undefined && { timeLimit: tc.time_limit }),
        ...(tc.memory_limit !== undefined && { memoryLimit: tc.memory_limit }),
      })),
    });

    logger.info("Submission queued for processing", { 
      submissionId: newSubmission.id, 
      userId: req.user.id, 
      problemId: problem_id 
    });

    sendCreated(res, {
      ...newSubmission,
      message: "Code submitted and queued for evaluation"
    }, "Code submitted successfully");
  } catch (err: any) {
    logger.error("Error submitting code", { error: err.message });
    sendError(res, "Failed to submit code");
  }
};

export const updateStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, runtime } = req.body;

    if (!status) {
      return sendError(res, "Status is required", 400);
    }

    const validStatuses: SubmissionStatus[] = ["Pending", "Accepted", "Wrong Answer", "Time Limit Exceeded", "Runtime Error", "Compilation Error"];
    if (!validStatuses.includes(status as SubmissionStatus)) {
      return sendError(res, `Invalid status. Allowed: ${validStatuses.join(", ")}`, 400);
    }

    const updatedSubmission = await updateSubmissionStatus(Number(id), status, runtime);

    if (!updatedSubmission) {
      return sendError(res, "Submission not found", 404);
    }

    sendSuccess(res, updatedSubmission, "Submission status updated successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to update submission status");
  }
};

export const getMySubmissions = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    const submissions = await getSubmissionsByUser(req.user.id);
    sendSuccess(res, submissions, "User submissions fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch user submissions");
  }
};

export const getStats = async (req: Request, res: Response) => {
  try {
    const stats = await getSubmissionStats();
    sendSuccess(res, stats, "Submission statistics fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch submission statistics");
  }
};