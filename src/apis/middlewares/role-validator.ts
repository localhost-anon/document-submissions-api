import type { Request, Response, NextFunction } from "express";
import { Forbidden } from "../../lib/errors";

enum Role {
  STAFF = "staff",
}

export const roleValidator = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (req.header("X-Role") !== Role.STAFF) throw Forbidden();
  next();
};
