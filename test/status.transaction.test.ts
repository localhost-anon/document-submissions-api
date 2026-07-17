import { randomUUID } from "node:crypto";
import request from "supertest";
import { createApp } from "../src/app";
import { AppDataSource } from "../src/config/dataSource";

const app = createApp();
const body = { title: "t", category: "c", body: "b" };

const createSubmission = async (): Promise<string> => {
  const res = await request(app)
    .post("/submissions")
    .set("Idempotency-Key", randomUUID())
    .send(body);
  return res.body.id as string;
};

const auditRows = (id: string) =>
  AppDataSource.query(
    "SELECT old_status, new_status, changed_by FROM status_audits WHERE submission_id = $1",
    [id],
  );

describe("status change transactional integrity", () => {
  it("writes exactly one audit row on a successful change", async () => {
    const id = await createSubmission();

    const res = await request(app)
      .patch(`/submissions/${id}/status`)
      .set("X-Role", "staff")
      .set("X-Actor", "alice")
      .send({ status: "approved", version: 1 });

    expect(res.status).toBe(200);
    expect(res.body.version).toBe(2);

    const rows = await auditRows(id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      old_status: "pending",
      new_status: "approved",
      changed_by: "alice",
    });
  });

  it("writes no audit row and leaves the status unchanged on conflict", async () => {
    const id = await createSubmission();

    await request(app)
      .patch(`/submissions/${id}/status`)
      .set("X-Role", "staff")
      .send({ status: "approved", version: 1 });

    const conflict = await request(app)
      .patch(`/submissions/${id}/status`)
      .set("X-Role", "staff")
      .send({ status: "rejected", version: 1 });

    expect(conflict.status).toBe(409);

    const rows = await auditRows(id);
    expect(rows).toHaveLength(1);
    expect(rows[0].new_status).toBe("approved");
  });
});
