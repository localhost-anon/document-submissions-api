import { MigrationInterface, QueryRunner } from "typeorm";

export class InitSubmission1784225648247 implements MigrationInterface {

public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS pg_trgm`);

    await queryRunner.query(`
      CREATE TYPE submissions_status_enum AS ENUM ('pending', 'approved', 'rejected')
    `);

    await queryRunner.query(`
      CREATE TABLE submissions (
        id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        title           text NOT NULL,
        category        text NOT NULL,
        body            text NOT NULL,
        reference_date  date,
        status          submissions_status_enum NOT NULL DEFAULT 'pending',
        version         integer NOT NULL DEFAULT 1,
        idempotency_key text UNIQUE,
        created_at      timestamptz NOT NULL DEFAULT now(),
        updated_at      timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`CREATE INDEX idx_submissions_category ON submissions (category)`);
    await queryRunner.query(`CREATE INDEX idx_submissions_created_at_id ON submissions (created_at, id)`);
    await queryRunner.query(`
      CREATE INDEX idx_submissions_title_body_trgm
        ON submissions USING gin ((title || ' ' || body) gin_trgm_ops)
    `);

    await queryRunner.query(`
      CREATE TABLE status_audits (
        id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        submission_id uuid NOT NULL,
        old_status    text NOT NULL,
        new_status    text NOT NULL,
        changed_by    text NOT NULL,
        changed_at    timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT fk_status_audits_submission
          FOREIGN KEY (submission_id) REFERENCES submissions (id) ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`CREATE INDEX idx_status_audits_submission_id ON status_audits (submission_id)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS status_audits`);
    await queryRunner.query(`DROP TABLE IF EXISTS submissions`);
    await queryRunner.query(`DROP TYPE IF EXISTS submissions_status_enum`);
  }

}
