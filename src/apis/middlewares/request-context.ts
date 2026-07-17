import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "node:crypto";
import { logger } from "../../lib/logger";
import { runWithContext } from "../../lib/request-context";

const REFERENCE_HEADER = "unique-reference-number";

export const requestContext = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const referenceNumber = req.header(REFERENCE_HEADER) ?? randomUUID();
  res.setHeader(REFERENCE_HEADER, referenceNumber);

  const requestLogger = logger.child({ referenceNumber });
  const start = process.hrtime.bigint();

  requestLogger.info({ method: req.method, url: req.url }, "request received");

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    requestLogger.info(
      {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        durationMs,
      },
      "request completed",
    );
  });

  runWithContext({ referenceNumber, logger: requestLogger }, next);
};
