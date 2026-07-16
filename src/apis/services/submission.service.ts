import { QueryFailedError } from "typeorm";
import { AppDataSource } from "../../config/dataSource";
import { Submission } from "../entities/Submission";
import type { CreateSubmissionDto } from "../dtos/create-submission.dto";
import { NotFound } from "../../lib/errors";

const PG_UNIQUE_VIOLATION = "23505";

export const create = async (
  dto: CreateSubmissionDto,
  idempotencyKey: string,
) => {
  const repo = AppDataSource.getRepository(Submission);

  try {
    const entity = repo.create({ ...dto, idempotencyKey });
    const submission = await repo.save(entity);
    return {
      submission,
      replayed: false,
    };
  } catch (err) {
    if (
      err instanceof QueryFailedError &&
      (err.driverError as { code?: string })?.code === PG_UNIQUE_VIOLATION
    ) {
      // Same Idempotency-Key already used so returning the original instead of creating duplicate copy
      const submission = await repo.findOneByOrFail({ idempotencyKey });
      return {
        submission,
        replayed: true,
      };
    }
    throw err; // unknown DB error
  }
};

export const getById = async (id: string): Promise<Submission> => {
  const repo = AppDataSource.getRepository(Submission);
  const submission = await repo.findOneBy({ id });
  if (!submission) throw NotFound("submission not found");
  return submission;
};
