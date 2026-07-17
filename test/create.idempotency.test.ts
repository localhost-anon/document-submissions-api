import { randomUUID } from "node:crypto";
import request from "supertest";
import { createApp } from "../src/app";
import { AppDataSource } from "../src/config/dataSource";

const app = createApp();
const body = { title: "Permit", category: "permits", body: "application text" };

describe("POST /submissions idempotency", () => {
  it("rejects a request without an Idempotency-Key", async () => {
    const res = await request(app).post("/submissions").send(body);
    expect(res.status).toBe(400);
  });

  it("creates once and replays the original on a repeated key", async () => {
    const key = randomUUID();

    const first = await request(app)
      .post("/submissions")
      .set("Idempotency-Key", key)
      .send(body);
    const second = await request(app)
      .post("/submissions")
      .set("Idempotency-Key", key)
      .send(body);

    expect(first.status).toBe(201);
    expect(second.status).toBe(200);
    expect(second.body.id).toBe(first.body.id);

    const rows = await AppDataSource.query(
      "SELECT count(*)::int AS count FROM submissions WHERE idempotency_key = $1",
      [key],
    );
    expect(rows[0].count).toBe(1);
  });
});
