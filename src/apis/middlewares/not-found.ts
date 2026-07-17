import type { Request, Response, NextFunction } from "express";
import { NotFound } from "../../lib/errors";

export const notFoundHandler = (
  _req: Request,
  _res: Response,
  next: NextFunction,
) => {
  next(NotFound("route not found"));
};
