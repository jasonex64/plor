// Drafting several days at once against the local stack (`npm run test:db`; docs/milestones/M40-draft-days-on-the-site.md): who may, that
// each day keeps off the ones before it and the ones the page holds, and that nothing is stored. Tilt's drafts are in
// ../letter-values/route.db.test.ts.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { ClockDayView, HeldDay } from "@/admin/clock-days";
import type { SubstringDraft } from "@/admin/substring-sets";
import { shiftDay } from "@/app/day-text";
import { getPool } from "@/lib/db";
import { GAME_ID, SUBSTRINGS_ID } from "@/platform/game";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest } from "@/test/request-scope";
import { ensureResearched, removeResearched } from "@/test/research-lists";
import { addSets, removeSets } from "@/test/substring-sets";
import { localStack } from "../../../../../../scripts/slot";
import { POST } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const LISTS = ["bread", "soup", "tool", "pasta", "hat", "cake", "bag", "bed", "cheese"];
const sessions = new Map<string, Map<string, string>>();
let loaded: string[] = [];
let added: string[] = [];
let dates: string[] = [];

const draft = (body: object) => POST(apiRequest("/api/admin/puzzles/draft", { method: "POST", body: { held: [], ...body } }));
const days = async <D>(game: string, on: string[], held: HeldDay[] = []) => ((await (await draft({ game, dates: on, held })).json()) as { days: D[] }).days;
const puzzles = async () => (await getPool().query<{ n: number }>("select count(*)::int as n from private.puzzle")).rows[0].n;

async function sessionFor(role: "admin" | "player"): Promise<Map<string, string>> {
  if (!sessions.has(role)) {
    sessions.set(role, (await signIn(`${RUN}-${role}@example.test`)).session);
    if (role === "admin") await getPool().query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-admin@example.test`]);
  }
  return sessions.get(role)!;
}

beforeAll(async () => {
  useLocalStack();
  loaded = await ensureResearched(localStack().databaseUrl, LISTS);
  added = await addSets(getPool());
  const first = (await getPool().query<{ d: string }>("select (private.today() + 540)::text as d")).rows[0].d;
  dates = [0, 1, 2].map((n) => shiftDay(first, n));
});

afterAll(async () => {
  const db = getPool();
  await db.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removeSets(db, added);
  await removeResearched(db, loaded);
  await db.end();
});

describe("who may draft", () => {
  it("answers 401 when signed out, and 403 admins_only to a player, before reading anything else", async () => {
    useSession(new Map());
    expect((await draft({})).status).toBe(401);
    useSession(await sessionFor("player"));
    const res = await draft({});
    expect([res.status, (await res.json()).error]).toEqual([403, "admins_only"]);
  });
});

describe("drafting days", () => {
  beforeEach(async () => useSession(await sessionFor("admin")));

  it("answers 400 for no game, no dates, a date twice, more than today and the week ahead, and a held day that isn't one", async () => {
    const nine = Array.from({ length: 9 }, (_, n) => shiftDay(dates[0], n));
    for (const body of [{ dates }, { game: GAME_ID }, { game: GAME_ID, dates: [] }, { game: GAME_ID, dates: ["soon"] }, { game: GAME_ID, dates: [dates[0], dates[0]] }, { game: GAME_ID, dates: nine }, { game: GAME_ID, dates, held: [{ date: dates[0] }] }]) {
      expect((await draft(body)).status).toBe(400);
    }
  });

  it("gives Offbeat a day for each date with no list asked twice, and stores nothing", async () => {
    const before = await puzzles();
    const got = await days<ClockDayView>(GAME_ID, [dates[2], dates[0], dates[1]]);
    expect(got.map((d) => d.date)).toEqual(dates);
    const lists = got.flatMap((d) => d.picks.map((p) => p.category));
    expect(new Set(lists).size).toBe(9);
    expect(await puzzles()).toBe(before);
  });

  it("gives Fragments a day for each date with no set used twice, nor one the page holds, and stores nothing", async () => {
    const before = await puzzles();
    const [held] = await days<SubstringDraft>(SUBSTRINGS_ID, [dates[2]]);
    const used = held.rounds.map((r) => r.letters);
    const got = await days<SubstringDraft>(SUBSTRINGS_ID, dates.slice(0, 2), [{ date: held.date, used }]);
    const sets = [...used, ...got.flatMap((d) => d.rounds.map((r) => r.letters))];
    expect(new Set(sets).size).toBe(21);
    for (const round of got[0].rounds) expect(round.words).toBeGreaterThanOrEqual(100);
    expect(await puzzles()).toBe(before);
  });
});
