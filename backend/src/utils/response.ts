import { Response } from "express";

export const sendSuccess = (
  res: Response,
  data: any,
  message: string = "Success",
  statusCode: number = 200
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendError = (
  res: Response,
  error: string,
  statusCode: number = 500
) => {
  return res.status(statusCode).json({
    success: false,
    error,
  });
};

export const sendCreated = (res: Response, data: any, message: string = "Resource created") => {
  return sendSuccess(res, data, message, 201);
};

export const sendNoContent = (res: Response) => {
  return res.status(204).send();
};
