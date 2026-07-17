import { MigrationInterface, QueryRunner } from "typeorm";

export class AlterTimestampPrecision1784263000000
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE submissions ALTER COLUMN created_at TYPE timestamptz(3)`,
    );
    await queryRunner.query(
      `ALTER TABLE submissions ALTER COLUMN updated_at TYPE timestamptz(3)`,
    );
    await queryRunner.query(
      `ALTER TABLE status_audits ALTER COLUMN changed_at TYPE timestamptz(3)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE status_audits ALTER COLUMN changed_at TYPE timestamptz`,
    );
    await queryRunner.query(
      `ALTER TABLE submissions ALTER COLUMN updated_at TYPE timestamptz`,
    );
    await queryRunner.query(
      `ALTER TABLE submissions ALTER COLUMN created_at TYPE timestamptz`,
    );
  }
}
