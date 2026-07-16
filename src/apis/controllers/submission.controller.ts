import type { Request, Response } from 'express';
import { BadRequest } from '../../lib/errors';
import * as submissionService from '../services/submission.service';
import type { CreateSubmissionDto } from '../dtos/create-submission.dto';

export const createSubmission = async (req: Request, res: Response) => {
  const idempotencyKey = req.header('Idempotency-Key');
  if (!idempotencyKey) throw BadRequest('Idempotency-Key header is required');

  const { submission, replayed } = await submissionService.createSubmission(
    req.body as CreateSubmissionDto,
    idempotencyKey,
  );
  res.status(replayed ? 200 : 201).json(submission);
};