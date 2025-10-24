import { Request, Response } from "express";
import {
  getAllContests,
  getContestById,
  getUpcomingContests,
  getOngoingContests,
  getPastContests,
  createContest,
  updateContest,
  deleteContest,
  getContestProblems,
  addProblemToContest,
  removeProblemFromContest,
  getContestParticipants,
  joinContest,
  leaveContest,
  isUserParticipant,
  getContestStats,
} from "../models/contestModel";
import leaderboardService from "../services/leaderboardService";
import { sendSuccess, sendError, sendCreated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";
import logger from "../config/logger";

export const getContests = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    
    let contests;
    switch (status) {
      case "upcoming":
        contests = await getUpcomingContests();
        break;
      case "ongoing":
        contests = await getOngoingContests();
        break;
      case "past":
        contests = await getPastContests();
        break;
      default:
        contests = await getAllContests();
    }

    sendSuccess(res, contests, "Contests fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching contests", { error: err.message });
    sendError(res, "Failed to fetch contests");
  }
};

export const getContest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const contest = await getContestById(id);

    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    // Get contest problems
    const problems = await getContestProblems(id);
    const stats = await getContestStats(id);

    sendSuccess(res, {
      ...contest,
      problems,
      stats,
    }, "Contest fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching contest", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to fetch contest");
  }
};

export const createNewContest = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    const { title, description, start_time, duration, max_participants, is_public, problems } = req.body;

    if (!title || !description || !start_time || !duration) {
      return sendError(res, "Title, description, start time, and duration are required", 400);
    }

    const startTime = new Date(start_time);
    if (startTime <= new Date()) {
      return sendError(res, "Start time must be in the future", 400);
    }

    const newContest = await createContest(
      title,
      description,
      startTime,
      Number(duration),
      req.user.id,
      max_participants ? Number(max_participants) : undefined,
      is_public !== false
    );

    // Add problems to contest if provided
    if (problems && Array.isArray(problems)) {
      for (let i = 0; i < problems.length; i++) {
        const problem = problems[i];
        await addProblemToContest(
          newContest.id,
          problem.problem_id,
          problem.points || 100,
          i
        );
      }
    }

    logger.info("Contest created", { contestId: newContest.id, createdBy: req.user.id });
    sendCreated(res, newContest, "Contest created successfully");
  } catch (err: any) {
    logger.error("Error creating contest", { error: err.message });
    sendError(res, "Failed to create contest");
  }
};

export const updateExistingContest = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const { title, description, start_time, duration, max_participants, is_public } = req.body;

    const contest = await getContestById(id);
    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    // Check if user is the creator or admin
    if (contest.created_by !== req.user.id && !req.user.is_admin) {
      return sendError(res, "Not authorized to update this contest", 403);
    }

    // Check if contest has already started
    if (new Date(contest.start_time) <= new Date()) {
      return sendError(res, "Cannot update contest that has already started", 400);
    }

    const updatedContest = await updateContest(
      id,
      title || contest.title,
      description || contest.description,
      start_time ? new Date(start_time) : new Date(contest.start_time),
      duration !== undefined ? Number(duration) : contest.duration,
      max_participants !== undefined ? Number(max_participants) : contest.max_participants,
      is_public !== undefined ? is_public : contest.is_public
    );

    logger.info("Contest updated", { contestId: id, updatedBy: req.user.id });
    sendSuccess(res, updatedContest, "Contest updated successfully");
  } catch (err: any) {
    logger.error("Error updating contest", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to update contest");
  }
};

export const deleteExistingContest = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const contest = await getContestById(id);

    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    // Check if user is the creator or admin
    if (contest.created_by !== req.user.id && !req.user.is_admin) {
      return sendError(res, "Not authorized to delete this contest", 403);
    }

    // Check if contest has already started
    if (new Date(contest.start_time) <= new Date()) {
      return sendError(res, "Cannot delete contest that has already started", 400);
    }

    await deleteContest(id);
    await leaderboardService.clearContestLeaderboard(id);

    logger.info("Contest deleted", { contestId: id, deletedBy: req.user.id });
    sendSuccess(res, null, "Contest deleted successfully");
  } catch (err: any) {
    logger.error("Error deleting contest", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to delete contest");
  }
};

export const joinContestHandler = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const contest = await getContestById(id);

    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    // Check if contest is public
    if (!contest.is_public) {
      return sendError(res, "Contest is not public", 403);
    }

    // Check if user is already a participant
    const isParticipant = await isUserParticipant(id, req.user.id);
    if (isParticipant) {
      return sendError(res, "Already joined this contest", 400);
    }

    // Check if contest has started
    const now = new Date();
    const startTime = new Date(contest.start_time);
    const endTime = new Date(startTime.getTime() + contest.duration * 60 * 1000);

    if (now > endTime) {
      return sendError(res, "Contest has already ended", 400);
    }

    // Check participant limit
    if (contest.max_participants) {
      const participants = await getContestParticipants(id);
      if (participants.length >= contest.max_participants) {
        return sendError(res, "Contest is full", 400);
      }
    }

    await joinContest(id, req.user.id);

    logger.info("User joined contest", { contestId: id, userId: req.user.id });
    sendSuccess(res, { message: "Successfully joined contest" }, "Joined contest successfully");
  } catch (err: any) {
    logger.error("Error joining contest", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to join contest");
  }
};

export const leaveContestHandler = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "Authentication required", 401);
    }

    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const contest = await getContestById(id);

    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    // Check if contest has started
    if (new Date(contest.start_time) <= new Date()) {
      return sendError(res, "Cannot leave contest that has already started", 400);
    }

    const left = await leaveContest(id, req.user.id);
    if (!left) {
      return sendError(res, "Not a participant of this contest", 400);
    }

    logger.info("User left contest", { contestId: id, userId: req.user.id });
    sendSuccess(res, { message: "Successfully left contest" }, "Left contest successfully");
  } catch (err: any) {
    logger.error("Error leaving contest", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to leave contest");
  }
};

export const getContestLeaderboard = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const limit = Number(req.query.limit) || 100;

    const contest = await getContestById(id);
    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    const leaderboard = await leaderboardService.getContestLeaderboard(id, limit);

    sendSuccess(res, {
      contest: {
        id: contest.id,
        title: contest.title,
        start_time: contest.start_time,
        duration: contest.duration,
      },
      leaderboard,
    }, "Contest leaderboard fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching contest leaderboard", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to fetch contest leaderboard");
  }
};

export const getContestParticipantsHandler = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) {
      return sendError(res, "Contest ID is required", 400);
    }
    const contest = await getContestById(id);

    if (!contest) {
      return sendError(res, "Contest not found", 404);
    }

    const participants = await getContestParticipants(id);

    sendSuccess(res, {
      contest: {
        id: contest.id,
        title: contest.title,
      },
      participants,
      total: participants.length,
    }, "Contest participants fetched successfully");
  } catch (err: any) {
    logger.error("Error fetching contest participants", { contestId: req.params.id, error: err.message });
    sendError(res, "Failed to fetch contest participants");
  }
};
