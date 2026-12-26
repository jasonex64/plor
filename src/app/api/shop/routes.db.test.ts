// The shop's routes for a signed-in player (run with `npm run test:db`; docs/milestones/M34-dabloons.md, 34d). What buying and
// wearing do is src/dabloons/shop.plor-app.db.test.ts's; here, who may ask, and that the price is the server's.
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { FRAME_PRICES } from "@/config/tunables";
import { FRAMES } from "@/dabloons/frames";
import type { Shop } from "@/dabloons/shop";
import { STATUS } from "@/lib/status";
import { signIn, useLocalStack } from "@/test/local-stack";
import { apiRequest, cookieJar } from "@/test/request-scope";
import { localStack } from "../../../../scripts/slot.ts";
import { GET } from "./route";
import { POST as buy } from "./buy/route";
import { POST as wear } from "./wear/route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
const email = `shop-${randomUUID()}@example.test`;
beforeAll(useLocalStack);
afterAll(async () => {
  await admin.query("delete from auth.users where email = $1", [email]);
  await admin.end();
});

const read = () => GET(apiRequest("/api/shop", { method: "GET" }));
const post = (handler: typeof buy, path: string, body: unknown) => handler(apiRequest(path, { method: "POST", body }));

describe("/api/shop", () => {
  it("refuses a visitor who isn't signed in", async () => {
    cookieJar.clear();
    expect((await read()).status).toBe(STATUS.unauthorized);
    expect((await post(buy, "/api/shop/buy", { frame: "ticket" })).status).toBe(STATUS.unauthorized);
    expect((await post(wear, "/api/shop/wear", { frame: null })).status).toBe(STATUS.unauthorized);
  });

  it("sells at the server's price, whatever the request says, and takes a frame off", async () => {
    await signIn(email);
    const { rows } = await admin.query<{ id: string }>("select id from auth.users where email = $1", [email]);
    await admin.query("insert into private.profile (user_id, username) values ($1, $2)", [rows[0].id, `r${rows[0].id.replaceAll("-", "").slice(0, 15)}`]);
    const { shop } = (await (await read()).json()) as { shop: Shop };
    expect(shop).toMatchObject({ balance: 0, owned: [], worn: null });
    const frame = shop.today[0];
    const price = FRAME_PRICES[FRAMES.find((f) => f.id === frame)!.tier];
    expect((await post(buy, "/api/shop/buy", { frame, price: 1 })).status).toBe(STATUS.conflict);
    await admin.query("insert into private.dabloon_ledger (user_id, reason, day, amount) values ($1, 'daily', '2001-03-05', $2)", [rows[0].id, price]);
    expect(await (await post(buy, "/api/shop/buy", { frame, price: 1 })).json()).toEqual({ ok: true, shop: { ...shop, owned: [frame], worn: null } });
    expect(await (await post(wear, "/api/shop/wear", { frame })).json()).toEqual({ ok: true, shop: { ...shop, owned: [frame], worn: frame } });
    expect(await (await post(wear, "/api/shop/wear", { frame: null })).json()).toEqual({ ok: true, shop: { ...shop, owned: [frame], worn: null } });
    expect((await post(wear, "/api/shop/wear", {})).status).toBe(STATUS.badRequest);
  });
});
