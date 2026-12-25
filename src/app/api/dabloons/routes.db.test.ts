// The dabloon routes for a signed-in player (run with `npm run test:db`; docs/milestones/M34-dabloons.md, 34b). What is paid is
// src/dabloons/dabloons.db.test.ts's; here, who may ask, and that a request says nothing about amounts.
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { STATUS } from "@/lib/status";
import { signIn, useLocalStack } from "@/test/local-stack";
import { apiRequest, cookieJar } from "@/test/request-scope";
import { localStack } from "../../../../scripts/slot.ts";
import { POST as collect } from "./route";
import { POST as seen } from "./seen/route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
const email = `dabloons-${randomUUID()}@example.test`;
beforeAll(useLocalStack);
afterAll(async () => {
  await admin.query("delete from auth.users where email = $1", [email]);
  await admin.end();
});

const post = (handler: typeof collect, path: string, body: unknown = {}) => handler(apiRequest(path, { method: "POST", body }));

describe("/api/dabloons", () => {
  it("refuses a visitor who isn't signed in", async () => {
    cookieJar.clear();
    expect((await post(collect, "/api/dabloons")).status).toBe(STATUS.unauthorized);
    expect((await post(seen, "/api/dabloons/seen", { payment: 1 })).status).toBe(STATUS.unauthorized);
  });

  it("gives the player's balance and new payments until they're acknowledged, and refuses what isn't a payment", async () => {
    await signIn(email);
    const { rows } = await admin.query<{ id: number }>(
      `insert into private.dabloon_ledger (user_id, reason, day, amount) select id, 'daily', '2001-03-05', 10 from auth.users where email = $1 returning id::int`,
      [email],
    );
    const payment = { id: rows[0].id, reason: "daily", day: "2001-03-05", amount: 10 };
    expect(await (await post(collect, "/api/dabloons", { amount: 999 })).json()).toEqual({ ok: true, balance: 10, unseen: [payment] });
    for (const bad of [undefined, "1", 0, 1.5, -1]) expect((await post(seen, "/api/dabloons/seen", { payment: bad })).status).toBe(STATUS.badRequest);
    expect((await post(seen, "/api/dabloons/seen", { payment: payment.id })).status).toBe(STATUS.ok);
    expect(await (await post(collect, "/api/dabloons")).json()).toEqual({ ok: true, balance: 10, unseen: [] });
  });
});
