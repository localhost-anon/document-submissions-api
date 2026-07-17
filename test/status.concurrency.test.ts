import { randomUUID } from "node:crypto";
import request from "supertest";
import { createApp } from "../src/app";

const app = createApp();
const body = { title: "t", category: "c", body: "b" };

const createSubmission = async (): Promise<string> => {
  const res = await request(app)
    .post("/submissions")
    .set("Idempotency-Key", randomUUID())
    .send(body);
  return res.body.id as string;
};

describe("PATCH /submissions/:id/status concurrency", () => {
  it("rejects a non-staff caller with 403", async () => {
    const id = await createSubmission();
    const res = await request(app)
      .patch(`/submissions/${id}/status`)
      .send({ status: "approved", version: 1 });
    expect(res.status).toBe(403);
  });

  it("allows one writer and rejects the stale one with 409", async () => {
    const id = await createSubmission();

    const patch = (version: number) =>
      request(app)
        .patch(`/submissions/${id}/status`)
        .set("X-Role", "staff")
        .send({ status: "approved", version });

    const [first, second] = await Promise.all([patch(1), patch(1)]);
    const statuses = [first.status, second.status].sort();

    expect(statuses).toEqual([200, 409]);
  });
});
