import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../lib/errors";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction, // required: Express checks fn.length === 4
) => {
  console.log("Error Handler Invoked");
  if (err instanceof AppError) {
    return res
      .status(err.status)
      .json({ error: { code: err.code, message: err.message } });
  }
  console.error(err);
  return res
    .status(500)
    .json({ error: { code: "internal", message: "internal server error" } });
};
