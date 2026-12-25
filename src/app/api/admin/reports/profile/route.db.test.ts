// Reporting a profile end to end against the local stack (run with `npm run test:db`; docs/milestones/M39-report-a-profile.md):
// real players sign in with emailed codes and report through the route; an admin lists, keeps and clears. A and C report B; X is
// an admin.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST as blockRoute } from "@/app/api/friends/block/route";
import { POST as reportRoute } from "@/app/api/friends/report/route";
import { POST as unblockRoute } from "@/app/api/friends/unblock/route";
import { GET as playerRoute } from "@/app/api/players/[username]/route";
import { POST as createProfile } from "@/app/api/profile/route";
import { getPool } from "@/lib/db";
import { signIn, useLocalStack, useSession } from "@/test/local-stack";
import { apiRequest } from "@/test/request-scope";
import { GET as listRoute } from "../route";
import { POST as decideRoute } from "./route";

vi.mock("next/headers", () => import("@/test/request-scope").then((m) => m.nextHeaders));
vi.mock("next/server", () => import("@/test/request-scope").then((m) => m.nextServer()));

const RUN = Date.now().toString(36);
const player = (tag: string) => ({ email: `${RUN}-${tag}@example.test`, username: `${tag}${RUN}`, userId: "", session: new Map<string, string>() });
const A = player("ra");
const B = player("rb");
const C = player("rc");
const X = player("rx");
const NAME = `Bee ${RUN}`;

async function call(route: (r: Request) => Promise<Response>, path: string, body?: unknown) {
  const response = await route(apiRequest(path, { method: body === undefined ? "GET" : "POST", body }));
  return { status: response.status, body: await response.json() };
}
const report = (username: unknown) => call(reportRoute, "/api/friends/report", { username });
const decide = (body: Record<string, unknown>) => call(decideRoute, "/api/admin/reports/profile", body);
const seen = async (username: string) =>
  (await (await playerRoute(apiRequest(`/api/players/${username}`, { method: "GET" }), { params: Promise.resolve({ username }) })).json()).player;
// Other test files' leftovers can't be here: each deletes its users, and with them their reports and records.
const list = async () => {
  const { body } = await call(listRoute, "/api/admin/reports");
  return {
    profiles: body.profiles.filter((p: { username: string }) => p.username.endsWith(RUN)),
    decisions: body.decisions.filter((d: { author: string }) => d.author.endsWith(RUN)),
  };
};
const ok = { status: 200, body: { ok: true } };
const refused = (status: number, error: string) => ({ status, body: { ok: false, error } });

beforeAll(useLocalStack);

afterAll(async () => {
  await getPool().query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await getPool().end();
});

describe("reporting a profile", () => {
  // Signing in polls the local inbox with expect.poll, which only runs inside a test.
  it("signs in four players; B has a display name and a bio, X is an admin", async () => {
    for (const p of [A, B, C, X]) {
      p.session = (await signIn(p.email)).session;
      expect((await call(createProfile, "/api/profile", { username: p.username })).status).toBe(201);
      p.userId = (await getPool().query<{ id: string }>("select id from auth.users where email = $1", [p.email])).rows[0].id;
    }
    await getPool().query("update private.profile set display_name = $2, bio = 'a rude bio' where user_id = $1", [B.userId, NAME]);
    await getPool().query("insert into private.admin (user_id) values ($1)", [X.userId]);
  });

  it("refuses your own profile, a name nobody has, and a player who blocked you, who looks the same as nobody", async () => {
    useSession(A.session);
    expect(await report(A.username)).toEqual(refused(409, "report_own_profile"));
    expect(await report(`nobody${RUN}`)).toEqual(refused(404, "player_not_found"));
    expect(await report(7)).toEqual(refused(400, "bad_request"));
    useSession(B.session);
    expect(await call(blockRoute, "/api/friends/block", { username: A.username })).toEqual(ok);
    useSession(A.session);
    expect(await report(B.username)).toEqual(refused(404, "player_not_found"));
    useSession(B.session);
    expect(await call(unblockRoute, "/api/friends/unblock", { username: A.username })).toEqual(ok);
  });

  it("takes one waiting report from each player, and tells only its reporter", async () => {
    useSession(A.session);
    expect((await seen(B.username)).reported).toBe(false);
    expect(await report(B.username)).toEqual(ok);
    expect(await report(B.username)).toEqual(ok);
    expect((await seen(B.username)).reported).toBe(true);
    useSession(C.session);
    expect((await seen(B.username)).reported).toBe(false);
    // C reports a player C has blocked: blocking is no reason to lose the button.
    expect(await call(blockRoute, "/api/friends/block", { username: B.username })).toEqual(ok);
    expect(await report(B.username)).toEqual(ok);
    useSession(B.session);
    expect(await seen(B.username)).not.toHaveProperty("reported");
  });

  it("answers 403 to a player who isn't an admin, and changes nothing", async () => {
    useSession(A.session);
    expect(await decide({ userId: B.userId, clear: true })).toEqual(refused(403, "admins_only"));
    expect((await seen(B.username)).bio).toBe("a rude bio");
  });

  it("lists the profile once for an admin, who keeps it; it leaves the list and can be reported again", async () => {
    useSession(X.session);
    expect((await list()).profiles).toEqual([{ userId: B.userId, username: B.username, displayName: NAME, bio: "a rude bio", reports: 2, firstReportedAt: expect.any(String) }]);
    expect(await decide({ userId: B.userId })).toEqual(refused(400, "bad_request"));
    expect(await decide({ userId: "not an id", clear: true })).toEqual(refused(400, "bad_request"));
    expect(await decide({ userId: C.userId, clear: true })).toEqual(refused(404, "report_not_found"));
    expect(await decide({ userId: B.userId, clear: false })).toEqual(ok);
    expect(await decide({ userId: B.userId, clear: true })).toEqual(refused(404, "report_not_found"));
    expect((await list()).profiles).toEqual([]);
    useSession(A.session);
    expect(await seen(B.username)).toMatchObject({ name: NAME, bio: "a rude bio", reported: false });
    expect(await report(B.username)).toEqual(ok);
  });

  it("clears the display name and bio, keeps the username, and logs both decisions, newest first", async () => {
    useSession(X.session);
    expect(await decide({ userId: B.userId, clear: true })).toEqual(ok);
    const logged = { id: expect.any(String), at: expect.any(String), adminId: X.userId, admin: X.username, author: B.username, body: `Name: ${NAME} · Bio: a rude bio` };
    expect(await list()).toEqual({ profiles: [], decisions: [{ ...logged, decision: "profile_cleared" }, { ...logged, decision: "profile_kept" }] });
    useSession(A.session);
    expect(await seen(B.username)).toMatchObject({ username: B.username, name: B.username, bio: null, reported: false });
  });
});
