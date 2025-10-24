import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import {
  createUser,
  getUserForAuth,
  getUserByUsername,
  getUserByEmail,
  validatePassword,
} from "../models/userModel";
import { sendSuccess, sendError, sendCreated } from "../utils/response";
import { AuthRequest } from "../middlewares/auth";

const generateToken = (userId: number): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }
  
  return jwt.sign(
    { userId }, 
    secret as string, 
    {
      expiresIn: process.env.JWT_EXPIRES_IN,
    } as jwt.SignOptions
  );
};

export const register = async (req: Request, res: Response) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return sendError(res, "Username, email, and password are required", 400);
    }

    if (password.length < 6) {
      return sendError(res, "Password must be at least 6 characters long", 400);
    }

    // Check if user already exists
    const existingUsername = await getUserByUsername(username);
    if (existingUsername) {
      return sendError(res, "Username already exists", 409);
    }

    const existingEmail = await getUserByEmail(email);
    if (existingEmail) {
      return sendError(res, "Email already exists", 409);
    }

    const newUser = await createUser(username, email, password);
    const token = generateToken(newUser.id);

    sendCreated(res, {
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        is_admin: newUser.is_admin,
      },
      token,
    }, "User registered successfully");
  } catch (err: any) {
    console.error(err);
    sendError(res, "Failed to register user");
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, "Email and password are required", 400);
    }

    const user = await getUserForAuth(email);
    if (!user || !user.password) {
      return sendError(res, "Invalid credentials", 401);
    }

    const isValidPassword = await validatePassword(password, user.password);
    if (!isValidPassword) {
      return sendError(res, "Invalid credentials", 401);
    }

    const token = generateToken(user.id);

    sendSuccess(res, {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        is_admin: user.is_admin,
      },
      token,
    }, "Login successful");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to login");
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "User not authenticated", 401);
    }

    sendSuccess(res, req.user, "Profile fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch profile");
  }
};

export const refreshToken = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return sendError(res, "User not authenticated", 401);
    }

    const newToken = generateToken(req.user.id);

    sendSuccess(res, { token: newToken }, "Token refreshed successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to refresh token");
  }
};
