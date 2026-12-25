// The live games' admin route against the local stack (run with `npm run test:db`; docs/milestones/M33-33d-live-games-admin.md):
// an admin reads what the games are played with, adds, edits and removes a category and a clipping, and adds or dismisses
// what players wrote; what doesn't fit is 409 and what is malformed 400; a player who isn't an admin gets 403, signed out
// 401. What it adds is its own and removed at the end. The rules themselves are supabase/tests/live_games_admin.test.sql's.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { LiveContent } from "@/admin/live-games";
import { FAVORITES_LISTS, FAVORITES_TEXT_MAX_LENGTH, LIVE_SEATS, PLANTED_BODY_MAX_LENGTH, PLANTED_HEAD_MAX_LENGTH, PLANTED_ROUNDS } from "@/config/tunables";
import { getPool } from "@/lib/db";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest, cookieJar } from "@/test/request-scope";
import { GET as liveGet, POST as livePost } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const admin = `ga${RUN}@example.test`;
const player = `gp${RUN}@example.test`;
const sessions = new Map<string, Map<string, string>>();
const mine = (name: string) => `${RUN} ${name}`;
const BODY = "One. {A} Two. {B} Three. {C} Four.";

const post = async (body: unknown) => {
  const r = await livePost(apiRequest("/api/admin/live", { method: "POST", body }));
  return { status: r.status, body: await r.json() };
};
const get = async () => {
  const r = await liveGet(apiRequest("/api/admin/live", { method: "GET" }));
  return { status: r.status, body: await r.json() };
};
const content = async () => (await get()).body as LiveContent;
const DONE = { status: 200, body: { ok: true } };
const refused = (status: number, error: string) => ({ status, body: expect.objectContaining({ ok: false, error }) });

beforeAll(useLocalStack);
afterAll(async () => {
  const db = getPool();
  await db.query("delete from private.live_category where text like $1", [`${RUN}%`]);
  await db.query("delete from private.live_suggestion where key like $1", [`${RUN}%`]);
  await db.query("delete from private.planted_clipping where head like $1", [`${RUN}%`]);
  await db.query("delete from private.base_log where action = 'live' and actor = (select 'admin:' || id from auth.users where email = $1)", [admin]);
  await db.query("delete from auth.users where email = any($1)", [[admin, player]]);
  await db.end();
});

describe("/api/admin/live", () => {
  // signIn asserts as it goes, which only a test may.
  it("signs in an admin and a player", async () => {
    for (const email of [admin, player]) sessions.set(email, (await signIn(email)).session);
    await getPool().query("insert into private.admin (user_id) select id from auth.users where email = $1", [admin]);
    useSession(sessions.get(admin)!);
  });

  it("lists what a full room needs and more", async () => {
    const { clippings, categories } = await content();
    // Eight players in pairs read a clipping a pair each round; Biggest Fan offers each two categories a list.
    expect(clippings.length).toBeGreaterThanOrEqual((LIVE_SEATS / 2) * PLANTED_ROUNDS);
    expect(categories.length).toBeGreaterThanOrEqual(LIVE_SEATS * FAVORITES_LISTS * 2);
    // The floors the database keeps (private.planted_clipping_remove, live_category_remove).
    expect([(LIVE_SEATS / 2) * PLANTED_ROUNDS, LIVE_SEATS * FAVORITES_LISTS * 2]).toEqual([12, 48]);
  });

  it("adds, edits and removes a category", async () => {
    expect(await post({ action: "add_category", text: `  ${mine("fruit")} ` })).toEqual(DONE);
    const made = (await content()).categories[0];
    expect(made.text).toBe(mine("fruit"));
    expect(await post({ action: "add_category", text: mine("FRUIT") })).toEqual(refused(409, "live_taken"));
    expect(await post({ action: "edit_category", id: made.id, text: mine("veg") })).toEqual(DONE);
    expect((await content()).categories[0]).toEqual({ id: made.id, text: mine("veg") });
    expect(await post({ action: "remove_category", id: made.id })).toEqual(DONE);
    expect((await content()).categories.some((c) => c.id === made.id)).toBe(false);
    expect(await post({ action: "remove_category", id: made.id })).toEqual(refused(409, "live_gone"));
    expect(await post({ action: "edit_category", id: made.id, text: mine("x") })).toEqual(refused(409, "live_gone"));
  });

  it("adds what a player wrote, as it is or reworded, or dismisses it", async () => {
    const names = ["as is", "reword", "no"].map(mine);
    await getPool().query("select private.keep_live_suggestions($1, $2)", [names, [names[1]]]);
    const waiting = async () => (await content()).suggestions.filter((s) => s.text.startsWith(RUN));
    expect((await waiting())[0]).toEqual({ text: names[1], written: 1, picked: 1 });
    expect(await post({ action: "add_category", text: names[0], suggestion: names[0] })).toEqual(DONE);
    expect(await post({ action: "add_category", text: mine("better"), suggestion: names[1] })).toEqual(DONE);
    expect(await post({ action: "dismiss_suggestion", text: names[2] })).toEqual(DONE);
    expect(await waiting()).toEqual([]);
    expect((await content()).categories.filter((c) => c.text.startsWith(RUN)).map((c) => c.text)).toEqual([mine("better"), names[0]]);
    expect(await post({ action: "dismiss_suggestion", text: names[2] })).toEqual(refused(409, "live_gone"));
  });

  it("adds, edits and removes a clipping", async () => {
    expect(await post({ action: "add_clipping", head: mine("goat"), body: "One. {A}\nTwo. {B}\nThree. {C}\nFour." })).toEqual(DONE);
    const made = (await content()).clippings[0];
    expect(made).toMatchObject({ head: mine("goat"), body: BODY });
    expect(await post({ action: "add_clipping", head: mine("GOAT"), body: BODY })).toEqual(refused(409, "live_taken"));
    // The same headline with another story: the old one is out of the way.
    expect(await post({ action: "edit_clipping", id: made.id, head: mine("goat"), body: `${BODY} Five.` })).toEqual(DONE);
    const edited = (await content()).clippings[0];
    expect(edited).toMatchObject({ head: mine("goat"), body: `${BODY} Five.` });
    expect((await content()).clippings.some((c) => c.id === made.id)).toBe(false);
    expect(await post({ action: "remove_clipping", id: edited.id })).toEqual(DONE);
    expect(await post({ action: "remove_clipping", id: edited.id })).toEqual(refused(409, "live_gone"));
  });

  it("refuses what is malformed", async () => {
    for (const text of ["", " ", "x".repeat(FAVORITES_TEXT_MAX_LENGTH + 1), 5, undefined]) expect(await post({ action: "add_category", text })).toEqual(refused(400, "category_invalid"));
    for (const [head, body] of [["", BODY], ["x".repeat(PLANTED_HEAD_MAX_LENGTH + 1), BODY], ["x", "x".repeat(PLANTED_BODY_MAX_LENGTH) + BODY], ["x", "{B} {A} {C}"], ["x", "{A} {B}"], ["x", null]]) {
      expect(await post({ action: "add_clipping", head, body })).toEqual(refused(400, "clipping_invalid"));
    }
    for (const id of [undefined, "1", -1, 1.5, 2 ** 31]) expect(await post({ action: "remove_clipping", id })).toEqual(refused(400, "bad_request"));
    expect(await post({ action: "drop" })).toEqual(refused(400, "bad_request"));
  });

  it("is an admin's alone", async () => {
    useSession(sessions.get(player)!);
    expect(await get()).toEqual(refused(403, "admins_only"));
    expect(await post({ action: "drop" })).toEqual(refused(403, "admins_only"));
    cookieJar.clear();
    expect(await get()).toEqual(refused(401, "not_signed_in"));
    expect(await post({ action: "drop" })).toEqual(refused(401, "not_signed_in"));
  });
});
