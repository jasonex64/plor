// Group invites end to end against the local Supabase stack, as src/app/api/groups/route.db.test.ts does for groups
// (docs/milestones/M37-group-invites.md): who may invite whom, what each side sees, and joining on an invite.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { AUTH_LIMITS } from "@/config/tunables";
import { hashKey } from "@/lib/auth-limits";
import { getPool } from "@/lib/db";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest } from "@/test/request-scope";
import { POST as block } from "../../friends/block/route";
import { GET as count } from "../../friends/requests/count/route";
import { POST as unblock } from "../../friends/unblock/route";
import { GET as playerRoute } from "../../players/[username]/route";
import { POST as createProfile } from "../../profile/route";
import { POST as create } from "../create/route";
import { GET as detail } from "../detail/route";
import { POST as leave } from "../leave/route";
import { POST as accept } from "./accept/route";
import { POST as cancel } from "./cancel/route";
import { POST as decline } from "./decline/route";
import { GET as invites, POST as send } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const player = (tag: string) => ({ email: `${RUN}-${tag}@example.test`, username: `${tag}${RUN}`, userId: "", session: new Map<string, string>() });
type Player = ReturnType<typeof player>;
// A makes the group; B is A's friend; C is nobody's.
const [A, B, C] = [player("ia"), player("ib"), player("ic")];

const json = async (response: Response) => ({ status: response.status, body: await response.json() });
const get = async (route: (r: Request) => Promise<Response>, path: string) => json(await route(apiRequest(path, { method: "GET" })));
const post = async (route: (r: Request) => Promise<Response>, path: string, body: unknown) => json(await route(apiRequest(path, { method: "POST", body })));
const error = (status: number, code: string) => ({ status, body: { ok: false, error: code } });
const shown = (p: Player) => ({ username: p.username, name: p.username });
const lookups = async (p: Player) =>
  (await getPool().query<{ n: number }>("select count(*)::int as n from private.auth_attempt where kind = 'lookup' and key = $1", [hashKey(p.userId)])).rows[0].n;

let club = "";
const invite = (p: Player | string) => post(send, "/api/groups/invites", { id: club, username: typeof p === "string" ? p : p.username });
const toCancel = (p: Player) => post(cancel, "/api/groups/invites/cancel", { id: club, username: p.username });
const join = () => post(accept, "/api/groups/invites/accept", { id: club });
const refuse = () => post(decline, "/api/groups/invites/decline", { id: club });
const waiting = async () => (await get(invites, "/api/groups/invites")).body.invites;
const groupsOn = async (p: Player) =>
  (await json(await playerRoute(apiRequest(`/api/players/${p.username}`, { method: "GET" }), { params: Promise.resolve({ username: p.username }) }))).body.player.groups;
const isMember = async (p: Player) =>
  (await getPool().query("select from private.group_member where group_id = $1 and user_id = $2", [club, p.userId])).rowCount === 1;

beforeAll(useLocalStack);

afterAll(async () => {
  await getPool().query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await getPool().query("delete from private.auth_attempt where kind = 'lookup' and key = any($1)", [[A, B, C].map((p) => hashKey(p.userId))]);
  await getPool().end();
});

describe("group invites", () => {
  // Signing in polls the local inbox with expect.poll, which only runs inside a test.
  it("signs in three players, two of them friends, and makes a group", async () => {
    for (const p of [A, B, C]) {
      p.session = (await signIn(p.email)).session;
      expect((await post(createProfile, "/api/profile", { username: p.username })).status).toBe(201);
      p.userId = (await getPool().query<{ id: string }>("select id from auth.users where email = $1", [p.email])).rows[0].id;
    }
    const [low, high] = [A.userId, B.userId].sort();
    await getPool().query("insert into private.friendship (user_a, user_b) values ($1, $2)", [low, high]);
    useSession(A.session);
    club = (await post(create, "/api/groups/create", { name: "Book Club" })).body.group.id;
  });

  it("a member invites a friend, who sees it once, on the count too, and joins", async () => {
    useSession(A.session);
    expect(await invite(B)).toEqual({ status: 200, body: { ok: true, invited: [shown(B)] } });
    // A repeat is the same invite, and a friend's name costs no lookup.
    expect(await invite(B)).toEqual({ status: 200, body: { ok: true, invited: [shown(B)] } });
    expect(await lookups(A)).toBe(0);
    expect((await get(detail, `/api/groups/detail?id=${club}`)).body.invited).toEqual([shown(B)]);
    expect(await groupsOn(B)).toEqual([{ id: club, name: "Book Club", state: "invited" }]);
    // Nobody is in a group before they say so.
    expect(await isMember(B)).toBe(false);

    useSession(B.session);
    expect(await waiting()).toEqual([{ id: club, name: "Book Club", from: shown(A) }]);
    expect((await get(count, "/api/friends/requests/count")).body).toEqual({ ok: true, count: 0, groupInvites: 1 });
    expect((await get(detail, `/api/groups/detail?id=${club}`)).status).toBe(404);
    expect(await join()).toEqual({ status: 200, body: { ok: true, group: { id: club, name: "Book Club" } } });
    expect(await isMember(B)).toBe(true);
    expect(await waiting()).toEqual([]);
    expect(await join()).toEqual(error(404, "group_invite_not_found"));

    useSession(A.session);
    expect((await get(detail, `/api/groups/detail?id=${club}`)).body.invited).toEqual([]);
    expect(await groupsOn(B)).toEqual([{ id: club, name: "Book Club", state: "member" }]);
  });

  it("refuses a player who isn't in the group, a member, the inviter, and a name nobody has", async () => {
    useSession(C.session);
    expect(await invite(A)).toEqual(error(404, "group_not_found"));
    expect(await join()).toEqual(error(404, "group_invite_not_found"));
    useSession(A.session);
    expect(await invite(B)).toEqual(error(409, "player_in_group"));
    expect(await invite(A)).toEqual(error(409, "player_in_group"));
    expect(await invite("nobody_has_this")).toEqual(error(404, "player_not_found"));
    expect(await post(send, "/api/groups/invites", { id: club })).toEqual({ status: 400, body: { ok: false, error: "bad_request" } });
    expect(await post(send, "/api/groups/invites", { id: "x", username: C.username })).toEqual(error(404, "group_not_found"));
  });

  it("any member may invite someone who isn't a friend; two invites are one line, and declining answers both", async () => {
    useSession(A.session);
    const before = await lookups(A);
    expect((await invite(C)).status).toBe(200);
    expect(await lookups(A)).toBe(before + 1);
    useSession(B.session);
    expect((await invite(C)).body.invited).toEqual([shown(C)]);
    useSession(C.session);
    expect(await waiting()).toEqual([{ id: club, name: "Book Club", from: shown(A) }]);
    expect((await refuse()).status).toBe(200);
    expect(await waiting()).toEqual([]);
    expect(await refuse()).toEqual(error(404, "group_invite_not_found"));
    expect(await isMember(C)).toBe(false);
  });

  it("an invite taken back, or whose sender has left, lets nobody in", async () => {
    useSession(A.session);
    await invite(C);
    expect(await toCancel(C)).toEqual({ status: 200, body: { ok: true, invited: [] } });
    expect(await toCancel(C)).toEqual(error(404, "group_invite_not_found"));
    useSession(B.session);
    await invite(C);
    expect((await post(leave, "/api/groups/leave", { id: club })).status).toBe(200);
    useSession(C.session);
    expect(await waiting()).toEqual([]);
    expect(await join()).toEqual(error(404, "group_invite_not_found"));
    expect(await isMember(C)).toBe(false);
  });

  it("a player who blocked the inviter never sees the invite, and the inviter can't tell", async () => {
    useSession(C.session);
    expect((await post(block, "/api/friends/block", { username: A.username })).status).toBe(200);
    useSession(A.session);
    expect(await invite(C)).toEqual({ status: 200, body: { ok: true, invited: [shown(C)] } });
    useSession(C.session);
    expect(await waiting()).toEqual([]);
    expect((await get(count, "/api/friends/requests/count")).body.groupInvites).toBe(0);
    expect(await join()).toEqual(error(404, "group_invite_not_found"));
    expect(await refuse()).toEqual(error(404, "group_invite_not_found"));
    useSession(A.session);
    expect((await get(detail, `/api/groups/detail?id=${club}`)).body.invited).toEqual([shown(C)]);
    // Lifting the block doesn't bring up an invite they never saw.
    useSession(C.session);
    expect((await post(unblock, "/api/friends/unblock", { username: A.username })).status).toBe(200);
    expect(await waiting()).toEqual([]);
  });

  it("the blocker is told to unblock first", async () => {
    useSession(A.session);
    await post(block, "/api/friends/block", { username: C.username });
    expect(await invite(C)).toEqual(error(409, "unblock_first"));
    expect(await groupsOn(C)).toBeUndefined();
    await post(unblock, "/api/friends/unblock", { username: C.username });
  });

  it("a full group refuses the join and keeps the invite", async () => {
    useSession(A.session);
    await invite(C);
    const filler = `${RUN}-fill`;
    await getPool().query("insert into auth.users (id, email) select gen_random_uuid(), $1 || n || '@example.test' from generate_series(1, 49) as n", [filler]);
    await getPool().query("insert into private.group_member (group_id, user_id) select $1, id from auth.users where email like $2", [club, `${filler}%`]);
    useSession(C.session);
    expect(await join()).toEqual(error(409, "group_full"));
    expect(await waiting()).toHaveLength(1);
    await getPool().query("delete from auth.users where email like $1", [`${filler}%`]);
    expect((await join()).status).toBe(200);
  });

  it("stops looking players up by invite at the lookup limit", async () => {
    useSession(A.session);
    const { limit } = AUTH_LIMITS.lookup;
    await getPool().query("insert into private.auth_attempt (kind, key) select 'lookup', $1 from generate_series(1, $2::int)", [hashKey(A.userId), limit]);
    expect(await invite("nobody_has_this")).toEqual(error(429, "too_many_attempts"));
  });
});
