import type { NextFunction, Request, Response } from "express";
import { AppError } from "../../lib/errors";
import { getLogger } from "../../lib/request-context";

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const logger = getLogger();

  if (err instanceof AppError) {
    logger.warn(
      { code: err.code, status: err.status, message: err.message },
      "handled error",
    );
    return res
      .status(err.status)
      .json({ error: { code: err.code, message: err.message } });
  }

  logger.error({ err }, "unhandled error");
  return res
    .status(500)
    .json({ error: { code: "internal", message: "internal server error" } });
};
