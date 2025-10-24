import { Request, Response } from "express";
import {
  getAllUsers,
  getUserById,
  getUserByUsername,
  createUser,
  getUserStats,
  getLeaderboard,
} from "../models/userModel";
import { sendSuccess, sendError, sendCreated } from "../utils/response";

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await getAllUsers();
    sendSuccess(res, users, "Users fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch users");
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await getUserById(Number(id));

    if (!user) {
      return sendError(res, "User not found", 404);
    }

    sendSuccess(res, user, "User fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch user");
  }
};

export const getUserByName = async (req: Request, res: Response) => {
  try {
    const { username } = req.params;
    
    if (!username) {
      return sendError(res, "Username is required", 400);
    }
    
    const user = await getUserByUsername(username);

    if (!user) {
      return sendError(res, "User not found", 404);
    }

    sendSuccess(res, user, "User fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch user");
  }
};

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;

    if (!password) {
      return sendError(res, "Password is required", 400);
    }

    // Check if user already exists
    const existingUser = await getUserByUsername(username);
    if (existingUser) {
      return sendError(res, "Username already exists", 409);
    }

    const newUser = await createUser(username, email, password);
    sendCreated(res, newUser, "User created successfully");
  } catch (err: any) {
    console.error(err);
    if (err.code === "23505") {
      // PostgreSQL unique violation
      sendError(res, "Email already exists", 409);
    } else {
      sendError(res, "Failed to create user");
    }
  }
};

export const getUserStatistics = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userStats = await getUserStats(Number(id));

    if (!userStats) {
      return sendError(res, "User not found", 404);
    }

    sendSuccess(res, userStats, "User statistics fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch user statistics");
  }
};

export const fetchLeaderboard = async (req: Request, res: Response) => {
  try {
    const limit = Number(req.query.limit) || 100;
    const leaderboard = await getLeaderboard(limit);
    sendSuccess(res, leaderboard, "Leaderboard fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch leaderboard");
  }
};
