import { Request, Response } from "express";
import {
  createTestCase,
  updateTestCase,
  deleteTestCase,
  getTestCasesByProblem,
} from "../models/testCaseModel";
import {
  createTag,
  updateTag,
  deleteTag,
  getAllTags,
  addTagToProblem,
  removeTagFromProblem,
} from "../models/tagModel";
import { getQueueStats, cleanupQueues } from "../services/queueService";
import leaderboardService from "../services/leaderboardService";
import judge0Service, { LANGUAGE_MAP } from "../services/judge0Service";
import { sendSuccess, sendError, sendCreated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";
import logger from "../config/logger";

// Test Case Management
export const createTestCaseForProblem = async (req: AuthRequest, res: Response) => {
  try {
    const { problemId } = req.params;
    const { input, expected_output, is_hidden, is_sample, time_limit, memory_limit } = req.body;

    if (!input || !expected_output) {
      return sendError(res, "Input and expected output are required", 400);
    }

    const testCase = await createTestCase(
      Number(problemId),
      input,
      expected_output,
      is_hidden || false,
      is_sample || false,
      time_limit,
      memory_limit
    );

    logger.info("Test case created", { 
      testCaseId: testCase.id, 
      problemId, 
      createdBy: req.user?.id 
    });

    sendCreated(res, testCase, "Test case created successfully");
  } catch (err: any) {
    logger.error("Error creating test case", { error: err.message });
    sendError(res, "Failed to create test case");
  }
};

export const updateTestCaseForProblem = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, "Test case ID is required", 400);
    }
    const { input, expected_output, is_hidden, is_sample, time_limit, memory_limit } = req.body;

    if (!input || !expected_output) {
      return sendError(res, "Input and expected output are required", 400);
    }

    const testCase = await updateTestCase(
      id,
      input,
      expected_output,
      is_hidden || false,
      is_sample || false,
      time_limit,
      memory_limit
    );

    if (!testCase) {
      return sendError(res, "Test case not found", 404);
    }

    logger.info("Test case updated", { testCaseId: id, updatedBy: req.user?.id });
    sendSuccess(res, testCase, "Test case updated successfully");
  } catch (err: any) {
    logger.error("Error updating test case", { error: err.message });
    sendError(res, "Failed to update test case");
  }
};

export const deleteTestCaseForProblem = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, "Test case ID is required", 400);
    }
    const deleted = await deleteTestCase(id);

    if (!deleted) {
      return sendError(res, "Test case not found", 404);
    }

    logger.info("Test case deleted", { testCaseId: id, deletedBy: req.user?.id });
    sendSuccess(res, null, "Test case deleted successfully");
  } catch (err: any) {
    logger.error("Error deleting test case", { error: err.message });
    sendError(res, "Failed to delete test case");
  }
};

export const getTestCasesForProblem = async (req: Request, res: Response) => {
  try {
    const { problemId } = req.params;
    const includeHidden = req.query.includeHidden === "true";
    
    const testCases = await getTestCasesByProblem(Number(problemId), includeHidden);
    
    sendSuccess(res, testCases, "Test cases fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching test cases", { error: err.message });
    sendError(res, "Failed to fetch test cases");
  }
};

// Tag Management
export const createNewTag = async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, color } = req.body;

    if (!name) {
      return sendError(res, "Tag name is required", 400);
    }

    const tag = await createTag(name, description, color);

    logger.info("Tag created", { tagId: tag.id, name, createdBy: req.user?.id });
    sendCreated(res, tag, "Tag created successfully");
  } catch (err: any) {
    if (err.code === "23505") {
      return sendError(res, "Tag name already exists", 409);
    }
    logger.error("Error creating tag", { error: err.message });
    sendError(res, "Failed to create tag");
  }
};

export const updateExistingTag = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, description, color } = req.body;

    if (!name) {
      return sendError(res, "Tag name is required", 400);
    }

    const tag = await updateTag(Number(id), name, description, color);

    if (!tag) {
      return sendError(res, "Tag not found", 404);
    }

    logger.info("Tag updated", { tagId: id, updatedBy: req.user?.id });
    sendSuccess(res, tag, "Tag updated successfully");
  } catch (err: any) {
    logger.error("Error updating tag", { error: err.message });
    sendError(res, "Failed to update tag");
  }
};

export const deleteExistingTag = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await deleteTag(Number(id));

    if (!deleted) {
      return sendError(res, "Tag not found", 404);
    }

    logger.info("Tag deleted", { tagId: id, deletedBy: req.user?.id });
    sendSuccess(res, null, "Tag deleted successfully");
  } catch (err: any) {
    logger.error("Error deleting tag", { error: err.message });
    sendError(res, "Failed to delete tag");
  }
};

export const getTags = async (req: Request, res: Response) => {
  try {
    const tags = await getAllTags();
    sendSuccess(res, tags, "Tags fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching tags", { error: err.message });
    sendError(res, "Failed to fetch tags");
  }
};

export const addTagToProblemHandler = async (req: AuthRequest, res: Response) => {
  try {
    const { problemId, tagId } = req.params;
    
    await addTagToProblem(Number(problemId), Number(tagId));
    
    logger.info("Tag added to problem", { 
      problemId, 
      tagId, 
      addedBy: req.user?.id 
    });
    
    sendSuccess(res, null, "Tag added to problem successfully");
  } catch (err: any) {
    logger.error("Error adding tag to problem", { error: err.message });
    sendError(res, "Failed to add tag to problem");
  }
};

export const removeTagFromProblemHandler = async (req: AuthRequest, res: Response) => {
  try {
    const { problemId, tagId } = req.params;
    
    const removed = await removeTagFromProblem(Number(problemId), Number(tagId));
    
    if (!removed) {
      return sendError(res, "Tag not associated with this problem", 404);
    }
    
    logger.info("Tag removed from problem", { 
      problemId, 
      tagId, 
      removedBy: req.user?.id 
    });
    
    sendSuccess(res, null, "Tag removed from problem successfully");
  } catch (err: any) {
    logger.error("Error removing tag from problem", { error: err.message });
    sendError(res, "Failed to remove tag from problem");
  }
};

// System Management
export const getSystemStats = async (req: Request, res: Response) => {
  try {
    const queueStats = await getQueueStats();
    const leaderboardStats = await leaderboardService.getLeaderboardStats();
    
    let judge0Status = "Unknown";
    try {
      await judge0Service.getSystemInfo();
      judge0Status = "Connected";
    } catch (error) {
      judge0Status = "Disconnected";
    }

    const stats = {
      queues: queueStats,
      leaderboard: leaderboardStats,
      judge0: {
        status: judge0Status,
      },
      timestamp: new Date().toISOString(),
    };

    sendSuccess(res, stats, "System statistics fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching system stats", { error: err.message });
    sendError(res, "Failed to fetch system statistics");
  }
};

export const cleanupSystem = async (req: AuthRequest, res: Response) => {
  try {
    await cleanupQueues();
    
    logger.info("System cleanup performed", { performedBy: req.user?.id });
    sendSuccess(res, null, "System cleanup completed successfully");
  } catch (err: any) {
    logger.error("Error during system cleanup", { error: err.message });
    sendError(res, "Failed to perform system cleanup");
  }
};

export const getJudge0Info = async (req: Request, res: Response) => {
  try {
    const systemInfo = await judge0Service.getSystemInfo();
    const languages = await judge0Service.getLanguages();

    sendSuccess(res, {
      systemInfo,
      languages,
      supportedLanguages: Object.keys(LANGUAGE_MAP || {}),
    }, "Judge0 information fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching Judge0 info", { error: err.message });
    sendError(res, "Failed to fetch Judge0 information");
  }
};

export const clearContestLeaderboard = async (req: AuthRequest, res: Response) => {
  try {
    const { contestId } = req.params;
    if (!contestId) {
      return sendError(res, "Contest ID is required", 400);
    }
    await leaderboardService.clearContestLeaderboard(contestId);
    
    logger.info("Contest leaderboard cleared", { 
      contestId, 
      clearedBy: req.user?.id 
    });
    
    sendSuccess(res, null, "Contest leaderboard cleared successfully");
  } catch (err: any) {
    logger.error("Error clearing contest leaderboard", { error: err.message });
    sendError(res, "Failed to clear contest leaderboard");
  }
};
