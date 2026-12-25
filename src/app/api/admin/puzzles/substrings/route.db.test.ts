// Approving a day of Fragments and drawing a part of one again, against the local stack (`npm run test:db`; docs/milestones/
// M16-16c-a-day-of-game-2.md; M40-draft-days-on-the-site.md): who may, and what the day from the page is held to. The letters are made up
// (src/test/substring-sets.ts), as no dictionary is loaded on CI.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { substringContent, type SubstringDayView, type SubstringDraft } from "@/admin/substring-sets";
import { shiftDay } from "@/app/day-text";
import { getPool } from "@/lib/db";
import { SUBSTRINGS_ID } from "@/platform/game";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest } from "@/test/request-scope";
import { addSets, removeSets } from "@/test/substring-sets";
import { POST as draft } from "../draft/route";
import { GET } from "../route";
import { POST as redraw } from "./redraw/route";
import { POST as approve } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
let added: string[] = [];
let ahead = "";
const sessions = new Map<string, Map<string, string>>();

const post = (route: (request: Request) => Promise<Response>, path: string, body: unknown) => route(apiRequest(`/api/admin/puzzles/${path}`, { method: "POST", body }));
const approveDay = (day: unknown) => post(approve, "substrings", { day });
const redrawDay = (body: object) => post(redraw, "substrings/redraw", { held: [], ...body });
const drafted = async (date: string): Promise<SubstringDraft> => (await (await post(draft, "draft", { game: SUBSTRINGS_ID, dates: [date], held: [] })).json()).days[0];
const listed = async (date: string) =>
  ((await (await GET(apiRequest("/api/admin/puzzles", { method: "GET" }))).json()) as { substringDays: SubstringDayView[] }).substringDays.find((d) => d.date === date);

async function sessionFor(role: "admin" | "player"): Promise<Map<string, string>> {
  if (!sessions.has(role)) {
    sessions.set(role, (await signIn(`${RUN}-${role}@example.test`)).session);
    if (role === "admin") await getPool().query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-admin@example.test`]);
  }
  return sessions.get(role)!;
}

beforeAll(async () => {
  useLocalStack();
  added = await addSets(getPool());
  ahead = (await getPool().query<{ d: string }>("select (private.today() + 420)::text as d")).rows[0].d;
});

afterAll(async () => {
  const db = getPool();
  await db.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [SUBSTRINGS_ID, ahead]);
  await db.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removeSets(db, added);
  await db.end();
});

describe("who may approve and redraw", () => {
  it("answers 401 when signed out", async () => {
    useSession(new Map());
    for (const res of [await approveDay({}), await redrawDay({ day: {} })]) expect(res.status).toBe(401);
  });

  it("answers 403 admins_only to a player, before reading anything else", async () => {
    useSession(await sessionFor("player"));
    for (const res of [await approveDay("not a day"), await redrawDay({ day: "not a day" })]) {
      expect(res.status).toBe(403);
      expect((await res.json()).error).toBe("admins_only");
    }
  });
});

describe("a day of Fragments from the page", () => {
  beforeEach(async () => useSession(await sessionFor("admin")));
  const refused = async (day: unknown, problem: RegExp) => {
    const res = await approveDay(day);
    expect(res.status).toBe(422);
    expect((await res.json()).problems.join("\n")).toMatch(problem);
    expect(await listed(ahead)).toBeUndefined();
  };

  it("is refused, with what's wrong, when it breaks the format, a round's rule or the gap between two uses of a set", async () => {
    const day = substringContent(await drafted(ahead));
    await refused({ ...day, bonus_letter: "ab" }, /"bonus_letter" must be one lower-case letter/);
    await refused({ ...day, rounds: day.rounds.slice(1) }, /has 6 rounds, expected 7/);
    await refused({ ...day, extra: 1 }, /unknown field "extra"/);
    // A set of the right length that no word holds.
    await refused({ ...day, rounds: day.rounds.with(6, "qqq"), bonus_letter: "a" }, /round 7: "qqq" doesn't fit the round/);
    const next = shiftDay(ahead, 1);
    await getPool().query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [SUBSTRINGS_ID, next, { ...day, date: next }]);
    try {
      await refused(day, new RegExp(`round 1: "${day.rounds[0]}" is used on a day too near`));
    } finally {
      await getPool().query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [SUBSTRINGS_ID, next]);
    }
  });

  it("is refused when it is over", async () => {
    const past = (await getPool().query<{ d: string }>("select (private.today() - 1)::text as d")).rows[0].d;
    const res = await approveDay(substringContent(await drafted(past)));
    expect([res.status, (await res.json()).error]).toEqual([409, "day_past"]);
  });

  it("has one part drawn again and the rest kept, and is stored and listed as the page showed it", async () => {
    const first = await drafted(ahead);
    const { day: second } = (await (await redrawDay({ day: substringContent(first), which: 2 })).json()) as { day: SubstringDraft };
    expect(second.rounds[2].letters).not.toBe(first.rounds[2].letters);
    expect({ ...second, rounds: second.rounds.with(2, first.rounds[2]) }).toEqual(first);
    const { day } = (await (await redrawDay({ day: substringContent(second), which: "bonus" })).json()) as { day: SubstringDraft };
    expect(day.bonusLetter).not.toBe(second.bonusLetter);
    expect(day.rounds).toEqual(second.rounds);
    expect((await (await approveDay(substringContent(day))).json()).ok).toBe(true);
    expect(await listed(ahead)).toEqual({ ...day, started: false, filled: false });
    // Approved days can be changed until they start.
    expect((await approveDay(substringContent(first))).status).toBe(200);
    expect((await listed(ahead))!.rounds).toEqual(first.rounds);
  });

  it("isn't redrawn for a part it doesn't have", async () => {
    const day = substringContent(await drafted(ahead));
    for (const which of [7, -1, 1.5, "1", undefined]) expect((await redrawDay({ day, which })).status).toBe(400);
  });
});
