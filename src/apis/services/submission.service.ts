import { QueryFailedError } from "typeorm";
import { AppDataSource } from "../../config/dataSource";
import { Submission, SubmissionStatus } from "../entities/Submission";
import type { CreateSubmissionDto } from "../dtos/create-submission.dto";
import { Conflict, NotFound } from "../../lib/errors";
import { StatusAudit } from "../entities/StatusAudit";
import { encodeCursor, type Cursor } from "../../lib/cursor";
import { notificationHub } from "../../lib/notification-hub";
import { getLogger } from "../../lib/request-context";

const PG_UNIQUE_VIOLATION = "23505";

export const create = async (
  dto: CreateSubmissionDto,
  idempotencyKey: string,
) => {
  const repo = AppDataSource.getRepository(Submission);
  const logger = getLogger();

  try {
    const entity = repo.create({ ...dto, idempotencyKey });
    const submission = await repo.save(entity);
    logger.info({ idempotencyKey, submissionId: submission.id }, "submission created");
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
      logger.info({ idempotencyKey, submissionId: submission.id }, "idempotent replay");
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
    if (!current) throw NotFound("submission not found");

    const result = await queryRunner.manager.update(
      Submission,
      { id, version: expectedVersion },
      { status: newStatus, version: () => "version + 1" },
    );
    if (result.affected === 0) {
      throw Conflict("submission was modified by someone else");
    }

    await queryRunner.manager.insert(StatusAudit, {
      submissionId: id,
      oldStatus: current.status,
      newStatus,
      changedBy,
    });

    await queryRunner.commitTransaction();

    const updated = await AppDataSource.getRepository(Submission).findOneByOrFail(
      { id },
    );

    notificationHub.broadcast("status.changed", {
      id: updated.id,
      oldStatus: current.status,
      newStatus: updated.status,
      version: updated.version,
      changedBy,
      at: new Date().toISOString(),
    });

    return updated;
  } catch (err) {
    await queryRunner.rollbackTransaction();
    throw err;
  } finally {
    await queryRunner.release(); // return the connection to the pool
  }
};

export const search = async (params: {
  q?: string | undefined;
  category?: string | undefined;
  cursor?: Cursor | undefined;
  limit: number;
}) => {
  const { q, category, cursor, limit } = params;

  const qb = AppDataSource.getRepository(Submission)
    .createQueryBuilder("s")
    .orderBy("s.createdAt", "ASC")
    .addOrderBy("s.id", "ASC")
    .take(limit + 1); 
    
  if (q) {
    qb.andWhere("(s.title ILIKE :q OR s.body ILIKE :q)", { q: `%${q}%` });
  }
  if (category) {
    qb.andWhere("s.category = :category", { category });
  }
  if (cursor) {
    qb.andWhere(
      "(s.createdAt, s.id) > (:cursorAt::timestamptz, :cursorId::uuid)",
      {
        cursorAt: cursor.createdAt,
        cursorId: cursor.id,
      },
    );
  }

  const rows = await qb.getMany();
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;

  const last = items[items.length - 1];
  const nextCursor =
    hasMore && last
      ? encodeCursor({ createdAt: last.createdAt.toISOString(), id: last.id })
      : null;

  return { items, nextCursor, hasMore };
};
