import { Request, Response } from "express";
import {
  getAllProblems as fetchAllProblems,
  getProblemById,
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemsByDifficulty,
} from "../models/problemModel";
import { sendSuccess, sendError, sendCreated } from "../utils/response";

export const getAllProblems = async (req: Request, res: Response) => {
  try {
    const { difficulty } = req.query;
    
    let problems;
    if (difficulty && typeof difficulty === 'string') {
      problems = await getProblemsByDifficulty(difficulty);
    } else {
      problems = await fetchAllProblems();
    }
    
    sendSuccess(res, problems, "Problems fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch problems");
  }
};

export const getProblem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const problem = await getProblemById(Number(id));

    if (!problem) {
      return sendError(res, "Problem not found", 404);
    }

    sendSuccess(res, problem, "Problem fetched successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to fetch problem");
  }
};

export const addProblem = async (req: Request, res: Response) => {
  try {
    const { title, description, difficulty } = req.body;

    if (!title || !description || !difficulty) {
      return sendError(res, "Title, description, and difficulty are required", 400);
    }

    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      return sendError(res, "Difficulty must be Easy, Medium, or Hard", 400);
    }

    const newProblem = await createProblem(title, description, difficulty);
    sendCreated(res, newProblem, "Problem created successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to create problem");
  }
};

export const editProblem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, difficulty } = req.body;

    if (!title || !description || !difficulty) {
      return sendError(res, "Title, description, and difficulty are required", 400);
    }

    if (!['Easy', 'Medium', 'Hard'].includes(difficulty)) {
      return sendError(res, "Difficulty must be Easy, Medium, or Hard", 400);
    }

    const updatedProblem = await updateProblem(Number(id), title, description, difficulty);

    if (!updatedProblem) {
      return sendError(res, "Problem not found", 404);
    }

    sendSuccess(res, updatedProblem, "Problem updated successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to update problem");
  }
};

export const removeProblem = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const deleted = await deleteProblem(Number(id));

    if (!deleted) {
      return sendError(res, "Problem not found", 404);
    }

    sendSuccess(res, null, "Problem deleted successfully");
  } catch (err) {
    console.error(err);
    sendError(res, "Failed to delete problem");
  }
};
