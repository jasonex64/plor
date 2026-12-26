// Tilt's routes against the local stack (`npm run test:db`; docs/milestones/M28-letter-values.md, 28b), the player's and the
// guest's: who may play, that no response before a win holds a value that wasn't given, and that each reaches only its own
// run. What a run does is in src/game/letter-values.plor-app.db.test.ts. The guest's bot check is answered here in
// Siteverify's place, as it has its own tests (src/app/api/guest/run/routes.db.test.ts) against the real one.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { LetterValuesRun } from "@/game/letter-values-state";
import { hashKey } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { newGuestToken } from "@/lib/guest-token";
import { LETTER_VALUES } from "@/platform/game";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest, cookieJar } from "@/test/request-scope";
import { POST as guestGuess } from "../guest/letter-values/guess/route";
import { GET as guestState } from "../guest/letter-values/route";
import { POST as guestStart } from "../guest/letter-values/start/route";
import { POST as guess } from "./guess/route";
import { GET as state } from "./route";
import { POST as start } from "./start/route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
// Every letter is worth 2, but z 5 and q 9: "triangle" is 16, and so is "zqa".
const VALUES = { ...Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((l) => [l, 2])), z: 5, q: 9 };
const WORDS = ["zqzqb", "zqa"];
let today = "";
const sessions = new Map<string, Map<string, string>>();

type Body = { ok: boolean; run: LetterValuesRun; outcome?: string; error?: string };
async function call(response: Promise<Response>) {
  const r = await response;
  return { status: r.status, body: (await r.json()) as Body };
}
const player = {
  state: () => call(state(apiRequest("/api/letter-values", { method: "GET" }))),
  start: () => call(start(apiRequest("/api/letter-values/start", { method: "POST" }))),
  guess: (body: unknown) => call(guess(apiRequest("/api/letter-values/guess", { method: "POST", body }))),
};
const guest = {
  state: () => call(guestState(apiRequest("/api/guest/letter-values", { method: "GET" }))),
  start: () => call(guestStart(apiRequest("/api/guest/letter-values/start", { method: "POST", body: { turnstileToken: "answered here" } }))),
  guess: (body: unknown) => call(guestGuess(apiRequest("/api/guest/letter-values/guess", { method: "POST", body }))),
};

// useSession is a test helper, not a React hook; the alias keeps react-hooks/rules-of-hooks from reading it as one.
const switchTo = useSession;
async function actAs(name: string): Promise<void> {
  if (!sessions.has(name)) {
    const email = `${RUN}-${name}@example.test`;
    sessions.set(name, (await signIn(email)).session);
    await getPool().query("insert into private.profile (user_id, username) select id, $2 from auth.users where email = $1", [email, `${name}${RUN}`]);
  }
  switchTo(sessions.get(name)!);
}

let bot = true;
beforeAll(async () => {
  useLocalStack();
  const db = getPool();
  today = (await db.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
  await db.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3)", [
    LETTER_VALUES.id,
    today,
    { format: 1, game_id: LETTER_VALUES.id, date: today, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } },
  ]);
  await db.query("insert into private.letter_values_key (puzzle_date, letter_values) values ($1::date, $2)", [today, VALUES]);
  await db.query("insert into private.dictionary_word (word_key, spelling, plain) select w, w, w from unnest($1::text[]) w on conflict do nothing", [WORDS]);
  const real = globalThis.fetch;
  vi.spyOn(globalThis, "fetch").mockImplementation((input, init) =>
    String(input).startsWith("https://challenges.cloudflare.com/") ? Promise.resolve(Response.json({ success: bot, hostname: "example.com" })) : real(input, init),
  );
});

beforeEach(() => {
  bot = true;
  cookieJar.clear();
});

afterAll(async () => {
  vi.restoreAllMocks();
  const db = getPool();
  await db.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await db.query("delete from private.guest_run where game_id = $1", [LETTER_VALUES.id]);
  await db.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [LETTER_VALUES.id, today]);
  await db.query("delete from private.dictionary_word where word_key = any($1)", [WORDS]);
  await db.end();
});

const waited = () => getPool().query("with p as (update private.letter_guess set created_at = created_at - interval '1 second') update private.guest_letter_guess set created_at = created_at - interval '1 second'");

// The same run through either set of routes.
async function plays(routes: typeof player): Promise<void> {
  const before = await routes.state();
  expect(before.body.run).toMatchObject({ status: "not_started", clue: null, target: null, given: null, values: null });
  const open = { date: today, status: "in_progress", top: 9, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 }, guesses: [], points: 1000, values: null };
  expect(await routes.start()).toEqual({ status: 200, body: { ok: true, run: open } });
  const first = await routes.guess({ date: today, text: "zqzqb" });
  // Whole bodies, so a value that isn't given can't be in one unseen.
  expect(first).toEqual({ status: 200, body: { ok: true, outcome: "counted", run: { ...open, guesses: [{ word: "zqzqb", total: 30, revealed: null }] } } });
  expect((await routes.state()).body).toEqual({ ok: true, run: first.body.run });
  await waited();
  const won = await routes.guess({ date: today, text: "zqa" });
  expect(won.body.run).toMatchObject({ status: "won", points: 1000, values: VALUES });
}

describe("a signed-in player", () => {
  it("answers 401 when signed out, on every route", async () => {
    switchTo(new Map());
    for (const res of [await player.state(), await player.start(), await player.guess({ date: today, text: "zqa" })]) expect(res.status).toBe(401);
  });

  it("plays to the win", async () => {
    await actAs("one");
    await plays(player);
  });

  it("reaches only their own run", async () => {
    await actAs("two");
    expect((await player.state()).body.run).toMatchObject({ status: "not_started", values: null });
    expect(await player.guess({ date: today, text: "zqa" })).toMatchObject({ status: 404, body: { error: "no_run" } });
  });

  it("answers 400 to a guess with no text, or no day", async () => {
    await actAs("two");
    for (const body of [{ date: today }, { text: "zqa" }, { date: "today", text: "zqa" }, { date: today, text: 5 }, { date: today, text: "z".repeat(41) }]) {
      expect((await player.guess(body)).status).toBe(400);
    }
  });
});

describe("a guest", () => {
  it("plays to the win on a cookie of their own", async () => {
    await plays(guest);
    cookieJar.clear();
    expect((await guest.state()).body.run).toMatchObject({ status: "not_started", values: null });
  });

  it("starts nothing when the bot check fails", async () => {
    bot = false;
    expect(await guest.start()).toMatchObject({ status: 400, body: { error: "captcha_failed" } });
    expect(cookieJar.size).toBe(0);
  });

  it("starts today's run on a cookie that played yesterday, whose run is deleted, so its open page is told it's over", async () => {
    const db = getPool();
    const token = newGuestToken();
    cookieJar.set("plor_guest", token);
    const yesterday = (await db.query<{ d: string }>("select (private.today() - 1)::text as d")).rows[0].d;
    // A day of its own, as a run needs one; its words don't matter.
    await db.query("insert into private.puzzle (game_id, puzzle_date, content) select game_id, $2::date, content || jsonb_build_object('date', $2::text) from private.puzzle where game_id = $1 and puzzle_date = $3::date", [
      LETTER_VALUES.id,
      yesterday,
      today,
    ]);
    try {
      await db.query("insert into private.guest_run (token_hash, game_id, puzzle_date) values ($1, $2, $3::date)", [hashKey(token), LETTER_VALUES.id, yesterday]);
      expect((await guest.start()).body.run).toMatchObject({ date: today, status: "in_progress" });
      expect(await guest.guess({ date: yesterday, text: "zqa" })).toMatchObject({ status: 409, body: { error: "run_over" } });
    } finally {
      await db.query("delete from private.guest_run where token_hash = $1", [hashKey(token)]);
      await db.query("delete from private.puzzle where game_id = $1 and puzzle_date = $2::date", [LETTER_VALUES.id, yesterday]);
    }
  });
});
