import type { Request, Response, NextFunction } from "express";
import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { BadRequest } from "../../lib/errors";

export const validateBody = <T extends object>(DtoClass: new () => T) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const instance = plainToInstance(DtoClass, req.body);
    const errors = await validate(instance, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });

    if (errors.length > 0) {
      const message = errors
        .flatMap((e) => Object.values(e.constraints ?? {}))
        .join("; ");
      throw BadRequest(message || "invalid request body");
    }

    req.body = instance;
    next();
  };
};
