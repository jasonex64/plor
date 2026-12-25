// The live routes end to end against the local Supabase stack (`npm run test:db`): the seat cookie, the bot check, the
// limits and a signed-in player's username (docs/milestones/M33-33b-rooms.md). What a room does is
// src/live/rooms.plor-app.db.test.ts's. Cloudflare's own answers are stubbed here, as in src/lib/turnstile.test.ts; the
// e2e test (e2e/live-rooms.e2e.ts) asks the real one with its test keys.
import { randomBytes } from "node:crypto";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_LIMITS, LIVE_COOKIE_SECONDS } from "@/config/tunables";
import { getPool } from "@/lib/db";
import type { LiveRoom } from "@/live/state";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest, cookieJar, cookieOptions } from "@/test/request-scope";
import { TURNSTILE_TEST_HOSTNAME } from "@/test/turnstile-keys";
import { POST as createProfile } from "../profile/route";
import { POST as drawings } from "./drawings/route";
import { POST as here } from "./here/route";
import { POST as join } from "./join/route";
import { POST as leave } from "./leave/route";
import { POST as lobby } from "./lobby/route";
import { POST as make } from "./make/route";
import { POST as me } from "./me/route";
import { POST as move } from "./move/route";
import { POST as remove } from "./remove/route";
import { POST as say } from "./say/route";
import { POST as settings } from "./settings/route";
import { POST as start } from "./start/route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const EMAIL = `${RUN}-live@example.test`;
const made: string[] = [];
const newIp = () => `10.${randomBytes(3).join(".")}`;
let ip = "";
let passes = true;

type Route = (request: Request) => Promise<Response>;
async function call(route: Route, body: Record<string, unknown>) {
  const response = await route(apiRequest("/api/live", { method: "POST", body, ip }));
  const reply = (await response.json()) as { code: string; error?: string; room: LiveRoom; drawings: unknown };
  if (route === make && response.ok) made.push(reply.code);
  return { status: response.status, ...reply };
}
const GUEST = { turnstileToken: "token" };
// A different browser: no cookies.
const newBrowser = () => cookieJar.clear();

beforeAll(() => {
  useLocalStack();
  const real = globalThis.fetch;
  vi.stubGlobal("fetch", (input: RequestInfo | URL, init?: RequestInit) =>
    String(input).startsWith("https://challenges.cloudflare.com/")
      ? Promise.resolve(Response.json(passes ? { success: true, hostname: TURNSTILE_TEST_HOSTNAME } : { success: false, "error-codes": ["invalid-input-response"] }))
      : real(input, init),
  );
});
beforeEach(() => {
  ip = newIp();
  newBrowser();
});
afterEach(() => {
  passes = true;
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await getPool().query("delete from private.live_room where code = any($1)", [made]);
  await getPool().query("delete from auth.users where email = $1", [EMAIL]);
});

describe("the live routes", () => {
  it("make a room for a guest, whose browser holds only a cookie for /api/live, and the database only its hash", async () => {
    const { status, code } = await call(make, { name: "Ann", ...GUEST });
    expect(status).toBe(201);
    expect(cookieOptions.get("plor_seat")).toEqual({ httpOnly: true, secure: true, sameSite: "lax", path: "/api/live", maxAge: LIVE_COOKIE_SECONDS });
    const token = cookieJar.get("plor_seat")!;
    const { rows } = await getPool().query("select row_to_json(p)::text as row from private.live_player p join private.live_room r on r.id = p.room_id where r.code = $1", [code]);
    expect(rows).toHaveLength(1);
    expect(rows[0].row).not.toContain(token);
    const reply = await call(here, { code });
    expect(reply.room).toMatchObject({ code, players: [{ name: "Ann", username: null, colour: 0 }] });
    expect(JSON.stringify(reply)).not.toContain(token);
  });

  it("let nobody signed out in without the bot check, and make nothing", async () => {
    const { code } = await call(make, { name: "Ann", ...GUEST });
    newBrowser();
    for (const body of [{}, { turnstileToken: 5 }]) {
      expect(await call(make, { name: "Bot", ...body })).toMatchObject({ status: 400, error: "captcha_failed" });
      expect(await call(join, { code, name: "Bot", ...body })).toMatchObject({ status: 400, error: "captcha_failed" });
    }
    passes = false;
    expect(await call(join, { code, name: "Bot", ...GUEST })).toMatchObject({ status: 400, error: "captcha_failed" });
    expect(cookieJar.size).toBe(0);
    const { rows } = await getPool().query("select from private.live_player p join private.live_room r on r.id = p.room_id where r.code = $1", [code]);
    expect(rows).toHaveLength(1);
  });

  it("show a signed-in player's username, with no bot check asked of them", async () => {
    const { code } = await call(make, { name: "Ann", ...GUEST });
    const { session } = await signIn(EMAIL);
    useSession(session);
    await createProfile(apiRequest("/api/profile", { method: "POST", body: { username: `live${RUN}` } }));
    const { status, room } = await call(join, { code, name: "Bea" });
    expect(status).toBe(200);
    expect(room.players).toMatchObject([{ username: null }, { name: "Bea", username: `live${RUN}`, colour: 1 }]);
  });

  it("stop an IP after ten rooms in an hour, and after thirty codes in five minutes", async () => {
    for (let i = 0; i < AUTH_LIMITS.live_make.limit; i++) expect((await call(make, { name: "Ann", ...GUEST })).status).toBe(201);
    expect(await call(make, { name: "Ann", ...GUEST })).toMatchObject({ status: 429, error: "too_many_attempts" });
    const [code] = made.slice(-1);
    newBrowser();
    for (let i = 0; i < AUTH_LIMITS.live_try.limit; i++) expect(await call(join, { code: "nope", name: "Ann", ...GUEST })).toMatchObject({ status: 404, error: "room_not_found" });
    // The right code too, so a guesser learns nothing once stopped.
    expect(await call(join, { code, name: "Ann", ...GUEST })).toMatchObject({ status: 429 });
    ip = newIp();
    expect((await call(join, { code, name: "Ann", ...GUEST })).status).toBe(200);
  });

  it("change a name, a drawing and the chat, refuse bad ones, and stop a seat that floods", async () => {
    const { code } = await call(make, { name: "Ann", ...GUEST });
    expect((await call(me, { code, name: "Bea" })).room.players[0].name).toBe("Bea");
    expect(await call(me, { code, name: "a b" })).toMatchObject({ status: 400, error: "name_invalid" });
    const drawing = [[[0, 100], [50, 50]]];
    const { room } = await call(me, { code, drawing });
    expect(room.players[0].art).toBe(1);
    expect((await call(drawings, { code })).drawings).toEqual({ [room.me]: { art: 1, drawing } });
    expect(await call(me, { code, drawing: [[[0.5, 1]]] })).toMatchObject({ status: 400, error: "drawing_invalid" });
    expect(await call(me, { code })).toMatchObject({ status: 400, error: "bad_request" });
    expect((await call(say, { code, text: "hi" })).room.chat).toMatchObject([{ name: "Bea", text: "hi" }]);
    expect(await call(say, { code, text: " " })).toMatchObject({ status: 400, error: "chat_invalid" });
    // Seven writes were made above, the refused ones included.
    for (let i = 7; i < AUTH_LIMITS.live_write.limit; i++) expect((await call(say, { code, text: "hi" })).status).toBe(200);
    expect(await call(say, { code, text: "hi" })).toMatchObject({ status: 429 });
    expect((await call(here, { code })).status).toBe(200);
  });

  it("remove someone, who is told so, and let someone leave", async () => {
    const { code } = await call(make, { name: "Ann", ...GUEST });
    const annsBrowser = new Map(cookieJar);
    newBrowser();
    const { room } = await call(join, { code, name: "Bea", ...GUEST });
    const beasBrowser = new Map(cookieJar);
    expect(await call(remove, { code, player: room.hostId })).toMatchObject({ status: 403, error: "not_host" });
    useSession(annsBrowser);
    expect(await call(remove, { code, player: "1" })).toMatchObject({ status: 400 });
    expect((await call(remove, { code, player: room.me })).room.players).toHaveLength(1);
    useSession(beasBrowser);
    expect(await call(here, { code })).toMatchObject({ status: 403, error: "removed" });
    useSession(annsBrowser);
    expect((await call(leave, { code })).status).toBe(200);
    expect(await call(here, { code })).toMatchObject({ status: 404, error: "no_seat" });
  });

  // docs/milestones/M33-33c-match.md: a move is counted apart from the chat, so a seat that has chatted itself out plays on.
  it("start a match, take its moves even from a seat that may write no more, and end it", async () => {
    const { code } = await call(make, { name: "Ann", ...GUEST });
    const annsBrowser = new Map(cookieJar);
    expect(await call(start, { code })).toMatchObject({ status: 409, error: "too_few_players" });
    for (const name of ["Bea", "Cy"]) {
      newBrowser();
      expect((await call(join, { code, name, ...GUEST })).room.match).toBeNull();
    }
    expect(await call(start, { code })).toMatchObject({ status: 403, error: "not_host" });
    const slow = { timer: "slow", double: "off", round2: "last", final: "big", categories: "mix" };
    expect(await call(settings, { code, settings: slow })).toMatchObject({ status: 403, error: "not_host" });
    useSession(annsBrowser);
    expect(await call(settings, { code, settings: { timer: "slow" } })).toMatchObject({ status: 400, error: "bad_request" });
    expect((await call(settings, { code, settings: slow })).room.settings).toEqual(slow);
    expect((await call(start, { code })).room.match).toMatchObject({ settings: slow, step: 1, phase: "write", mine: { moves: [] } });
    for (let i = 4; i < AUTH_LIMITS.live_write.limit; i++) await call(say, { code, text: "hi" });
    expect(await call(say, { code, text: "hi" })).toMatchObject({ status: 429 });
    const write = { do: "write", categories: ["a", "b", ""] };
    expect(await call(move, { code, step: 1, move: { ...write, categories: ["a"] } })).toMatchObject({ status: 400, error: "bad_request" });
    expect((await call(move, { code, step: 1, move: write })).room.match).toMatchObject({ step: 1, players: [{ in: true }, { in: false }, { in: false }], mine: { moves: [write] } });
    // The step's time runs out, and the page's next ask moves the match on.
    await getPool().query("update private.live_match set deadline = now() where room_id = (select id from private.live_room where code = $1)", [code]);
    expect((await call(here, { code })).room.match).toMatchObject({ step: 2, phase: "pick" });
    // An ask reads the match's state from the database once: most of what the database sends (docs/milestones/M33-33c-match.md, Numbers).
    const asked = vi.spyOn(getPool(), "query");
    expect((await call(here, { code })).room.match).toMatchObject({ step: 2 });
    expect(asked.mock.calls.filter(([sql]) => /\bstate\b[^]*from private\.live_match/.test(String(sql)))).toHaveLength(1);
    asked.mockRestore();
    await getPool().query("delete from private.auth_attempt where kind = 'live_write'");
    expect((await call(lobby, { code })).room.match).toBeNull();
  });
});
