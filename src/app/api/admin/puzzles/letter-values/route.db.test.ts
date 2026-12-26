// Drawing and approving a day of Tilt against the local stack (`npm run test:db`; docs/milestones/M28-letter-values.md,
// 28a): who may, that a drawn day can be approved as it stands, and that no listing gives a value that isn't given.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { Pool } from "pg";
import type { LetterValuesDraw, LetterValuesDayView } from "@/admin/letter-values-day";
import { getPool } from "@/lib/db";
import { LETTER_VALUES } from "@/platform/game";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest } from "@/test/request-scope";
import { localStack } from "../../../../../../scripts/slot.ts";
import { GET } from "../route";
import { POST as draft } from "../draft/route";
import { POST as approve } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });
const sessions = new Map<string, Map<string, string>>();
let ahead = "";
let today = "";
let past = "";

const drawDay = ({ date }: { date: string }) => draft(apiRequest("/api/admin/puzzles/draft", { method: "POST", body: { game: LETTER_VALUES.id, dates: [date], held: [] } }));
const approveDay = (body: unknown) => approve(apiRequest("/api/admin/puzzles/letter-values", { method: "POST", body }));
const drawn = async (date: string) => ((await (await drawDay({ date })).json()) as { days: LetterValuesDraw[] }).days[0];
const listing = async () => (await GET(apiRequest("/api/admin/puzzles", { method: "GET" }))).text();
const listed = async (date: string) => (JSON.parse(await listing()) as { letterValuesDays: LetterValuesDayView[] }).letterValuesDays.find((d) => d.date === date);

async function sessionFor(role: "admin" | "player"): Promise<Map<string, string>> {
  if (!sessions.has(role)) {
    sessions.set(role, (await signIn(`${RUN}-${role}@example.test`)).session);
    if (role === "admin") await getPool().query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-admin@example.test`]);
  }
  return sessions.get(role)!;
}

beforeAll(async () => {
  useLocalStack();
  ({ ahead, today, past } = (await admin.query("select (private.today() + 440)::text as ahead, private.today()::text as today, (private.today() - 1)::text as past")).rows[0]);
  // Made-up everyday words to draw from, as no dictionary is loaded on CI; no English word starts with zq.
  await admin.query(`insert into private.dictionary_word (word_key, spelling, plain, everyday)
    select w, w, w, true from (
      select distinct 'zq' || substr(translate(md5(n::text), '0123456789', 'ghijklmnop'), 1, 3 + n % 6) as w from generate_series(1, 6000) n
    ) made on conflict do nothing`);
});

afterAll(async () => {
  await admin.query("delete from private.dictionary_word where word_key like 'zq%'");
  await admin.query("delete from private.puzzle where game_id = $1 and puzzle_date = any($2::date[])", [LETTER_VALUES.id, [ahead, today]]);
  await admin.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await admin.end();
  await getPool().end();
});

describe("who may draw and approve", () => {
  it("answers 401 when signed out", async () => {
    useSession(new Map());
    expect((await drawDay({ date: ahead })).status).toBe(401);
    expect((await approveDay({})).status).toBe(401);
  });

  it("answers 403 admins_only to a player, before reading anything else", async () => {
    useSession(await sessionFor("player"));
    for (const res of [await drawDay({ date: "soon" }), await approveDay({})]) {
      expect(res.status).toBe(403);
      expect((await res.json()).error).toBe("admins_only");
    }
  });
});

describe("a day of Tilt", () => {
  beforeEach(async () => useSession(await sessionFor("admin")));

  it("is drawn with its total and how many words work, and stores nothing", async () => {
    const { day, target, works } = await drawn(ahead);
    expect(day).toMatchObject({ format: 1, game_id: LETTER_VALUES.id, date: ahead });
    expect(target).toBe([...day.clue].reduce((sum, letter) => sum + day.values[letter], 0));
    expect(works).toBeGreaterThanOrEqual(50);
    expect(await listed(ahead)).toBeUndefined();
  });

  it("is approved as drawn, then listed with its given letters' values and no other", async () => {
    const { day, target } = await drawn(ahead);
    expect((await (await approveDay({ day })).json()).ok).toBe(true);
    const given = Object.fromEntries(day.given.map((letter) => [letter, day.values[letter]]));
    expect(await listed(ahead)).toEqual({ date: ahead, clue: day.clue, target, given, started: false, filled: false });
    const key = await admin.query("select letter_values from private.letter_values_key where puzzle_date = $1::date", [ahead]);
    expect(key.rows[0].letter_values).toEqual(day.values);
    // What a player's notes go up to.
    const kept = await admin.query("select content -> 'top' as top from private.puzzle where game_id = 'letter-values' and puzzle_date = $1::date", [ahead]);
    expect(kept.rows[0].top).toBe(7);
  });

  it("answers 400 for a date that isn't one, and 422 naming what's wrong with a day", async () => {
    expect((await drawDay({ date: "soon" })).status).toBe(400);
    const { day } = await drawn(ahead);
    const res = await approveDay({ day: { ...day, values: { ...day.values, a: 12 } } });
    expect(res.status).toBe(422);
    expect((await res.json()).problems).toEqual(["every value must be a whole number, 1 to 7"]);
  });

  it("answers 409 for a day that has started, and one that's over", async () => {
    const { day } = await drawn(today);
    expect((await approveDay({ day })).status).toBe(200);
    const started = await approveDay({ day });
    expect([started.status, (await started.json()).error]).toEqual([409, "puzzle_started"]);
    expect((await listed(today))?.started).toBe(true);
    const over = await approveDay({ day: { ...day, date: past } });
    expect([over.status, (await over.json()).error]).toEqual([409, "day_past"]);
  });

  it("says so when the dictionary has too few words to draw from", async () => {
    await admin.query("update private.dictionary_word set everyday = false where word_key like 'zq%'");
    const loaded = (await admin.query("select 1 from private.dictionary_word where everyday limit 1")).rows.length > 0;
    try {
      const res = await drawDay({ date: ahead });
      // A local base with the real dictionary loaded can still draw.
      if (loaded) expect(res.status).toBe(200);
      else expect([res.status, (await res.json()).error]).toEqual([503, "no_day_drawn"]);
    } finally {
      await admin.query("update private.dictionary_word set everyday = true where word_key like 'zq%'");
    }
  });
});
