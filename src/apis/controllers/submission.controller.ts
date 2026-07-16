import type { Request, Response } from "express";
import { BadRequest } from "../../lib/errors";
import * as submissionService from "../services/submission.service";
import type { CreateSubmissionDto } from "../dtos/create-submission.dto";
import { isUUID } from "class-validator";
import { UpdateStatusDto } from "../dtos/update-status.dto";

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
  if (typeof id !== 'string' || !isUUID(id)) throw BadRequest('invalid submission id');

  const { status, version } = req.body as UpdateStatusDto;
  const changedBy = req.header('X-Actor') ?? 'staff'; // who made the change, for the audit

  const submission = await submissionService.changeStatus({
    id,
    newStatus: status,
    expectedVersion: version,
    changedBy,
  });
  res.json(submission); // 200
};