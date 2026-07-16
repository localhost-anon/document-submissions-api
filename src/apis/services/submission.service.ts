import { QueryFailedError } from "typeorm";
import { AppDataSource } from "../../config/dataSource";
import { Submission, SubmissionStatus } from "../entities/Submission";
import type { CreateSubmissionDto } from "../dtos/create-submission.dto";
import { Conflict, NotFound } from "../../lib/errors";
import { StatusAudit } from "../entities/StatusAudit";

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

export const changeStatus = async (params: {
  id: string;
  newStatus: SubmissionStatus;
  expectedVersion: number;
  changedBy: string;
}): Promise<Submission> => {
  const { id, newStatus, expectedVersion, changedBy } = params;

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    const current = await queryRunner.manager.findOneBy(Submission, { id });
    if (!current) throw NotFound('submission not found');

    const result = await queryRunner.manager.update(
      Submission,
      { id, version: expectedVersion },
      { status: newStatus, version: () => 'version + 1' },
    );
    if (result.affected === 0) {
      throw Conflict('submission was modified by someone else');
    }

    await queryRunner.manager.insert(StatusAudit, {
      submissionId: id,
      oldStatus: current.status,
      newStatus,
      changedBy,
    });

    await queryRunner.commitTransaction();
    return await AppDataSource.getRepository(Submission).findOneByOrFail({ id });
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release();      // return the connection to the pool
  }
};