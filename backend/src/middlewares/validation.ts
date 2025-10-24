import { Request, Response, NextFunction } from "express";

export const validateProblemId = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
  if (!id || isNaN(Number(id))) {
    return res.status(400).json({
      success: false,
      error: "Invalid problem ID",
    });
  }
  next();
};

export const validateSubmission = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { problem_id, code, language } = req.body;

  if (!problem_id || !code || !language) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields: problem_id, code, language",
    });
  }

  const validLanguages = ["python", "javascript", "java", "cpp", "c"];
  if (!validLanguages.includes(language.toLowerCase())) {
    return res.status(400).json({
      success: false,
      error: `Invalid language. Allowed: ${validLanguages.join(", ")}`,
    });
  }

  next();
};

export const validateUser = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { username, email } = req.body;

  if (!username || !email) {
    return res.status(400).json({
      success: false,
      error: "Missing required fields: username, email",
    });
  }

  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      error: "Invalid email format",
    });
  }

  next();
};
