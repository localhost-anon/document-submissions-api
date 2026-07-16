import type { Request, Response } from "express";
import { BadRequest } from "../../lib/errors";
import * as submissionService from "../services/submission.service";
import type { CreateSubmissionDto } from "../dtos/create-submission.dto";
import { isUUID } from "class-validator";
import { UpdateStatusDto } from "../dtos/update-status.dto";
import { decodeCursor } from "../../lib/cursor";

export const createSubmission = async (req: Request, res: Response) => {
  const idempotencyKey = req.header("Idempotency-Key");
  if (!idempotencyKey) throw BadRequest("Idempotency-Key header is required");

  const { submission, replayed } = await submissionService.create(
    req.body as CreateSubmissionDto,
    idempotencyKey,
  );

  res.status(replayed ? 200 : 201).json(submission);
};

export const getSubmissionById = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (typeof id !== "string" || !isUUID(id)) {
    throw BadRequest("invalid submission id");
  }
  const submission = await submissionService.getById(id);
  res.json(submission);
};

export const updateSubmissionStatus = async (req: Request, res: Response) => {
  const id = req.params.id;
  if (typeof id !== "string" || !isUUID(id))
    throw BadRequest("invalid submission id");

  const { status, version } = req.body as UpdateStatusDto;
  const changedBy = req.header("X-Actor") ?? "staff"; // who made the change, for the audit

  const submission = await submissionService.changeStatus({
    id,
    newStatus: status,
    expectedVersion: version,
    changedBy,
  });
  res.json(submission); // 200
};

const parseLimit = (raw: unknown): number => {
  const n = typeof raw === "string" ? parseInt(raw, 10) : NaN;
  if (Number.isNaN(n) || n < 1) return 20; // default
  return Math.min(n, 100); // cap
};

export const searchSubmissions = async (req: Request, res: Response) => {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const category =
    typeof req.query.category === "string" ? req.query.category : undefined;
  const rawCursor =
    typeof req.query.cursor === "string" ? req.query.cursor : undefined;
  const cursor = rawCursor ? decodeCursor(rawCursor) : undefined;

  const { items, nextCursor, hasMore } = await submissionService.search({
    q,
    category,
    cursor,
    limit: parseLimit(req.query.limit),
  });

  res.json({ items, next_cursor: nextCursor, has_more: hasMore });
};
