import { randomUUID } from "node:crypto";
import request from "supertest";
import { createApp } from "../src/app";
import { AppDataSource } from "../src/config/dataSource";

const app = createApp();

const createSubmission = (category: string, title: string) =>
  request(app)
    .post("/submissions")
    .set("Idempotency-Key", randomUUID())
    .send({ title, category, body: "application body" });

describe("GET /search", () => {
  it("is safe against SQL injection in the query term", async () => {
    await createSubmission("permits", "permit");

    const res = await request(app)
      .get("/search")
      .query({ q: "'; DROP TABLE submissions;--" });

    expect(res.status).toBe(200);

    const rows = await AppDataSource.query(
      "SELECT to_regclass('public.submissions') AS table",
    );
    expect(rows[0].table).toBe("submissions");
  });

  it("paginates with a stable cursor", async () => {
    const category = `test-${randomUUID()}`;
    await createSubmission(category, "permit one");
    await createSubmission(category, "permit two");
    await createSubmission(category, "permit three");

    const page1 = await request(app).get("/search").query({ category, limit: 2 });
    expect(page1.body.items).toHaveLength(2);
    expect(page1.body.has_more).toBe(true);

    const page2 = await request(app)
      .get("/search")
      .query({ category, limit: 2, cursor: page1.body.next_cursor });
    expect(page2.body.items).toHaveLength(1);
    expect(page2.body.has_more).toBe(false);
  });
});
