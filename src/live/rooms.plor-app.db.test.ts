// Live rooms as plor_app really does them (docs/milestones/M33-33b-rooms.md): its grants, its RLS policies and the
// functions it calls, on many connections at once, as eight friends joining together are. Locally the routes connect as
// postgres (ROADMAP), so this file's pool switches each connection to plor_app. The tables' own rules are in
// supabase/tests/live_rooms.test.sql. The rooms made here are removed at the end.
import { randomBytes } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { LIVE_SEATS } from "@/config/tunables";
import { hashKey } from "@/lib/auth-limits";
import { draw, drawingsFor, joinRoom, leave, makeRoom, removePlayer, rename, requireSeat, roomFor, say, stillHere, type Seat, type Visitor } from "./rooms";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 2 });
const app = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 10, options: "-c role=plor_app" });
const made: string[] = [];
afterAll(async () => {
  await admin.query("delete from private.live_room where code = any($1)", [made]);
  await admin.end();
  await app.end();
});

const LISTEN = { url: "http://listen", publishableKey: "public" };
const visitor = (): Visitor => ({ hash: hashKey(randomBytes(20).toString("base64url")), userId: null });
const view = (seat: Seat) => roomFor(app, seat, LISTEN);
const refused = (code: string) => expect.objectContaining({ code });
const ago = (seat: Seat, seconds: number) => admin.query("update private.live_player set seen_at = now() - make_interval(secs => $2) where id = $1", [seat.playerId, seconds]);

let code = "";
let hostVisitor: Visitor;
let host: Seat;
beforeEach(async () => {
  hostVisitor = visitor();
  code = await makeRoom(app, hostVisitor, "Host", "favorites");
  made.push(code);
  host = await requireSeat(app, hostVisitor.hash, code);
});

describe("a live room", () => {
  it("is on the plor_app role, so what follows is what the app may do", async () => {
    expect((await app.query("select current_user as who")).rows[0].who).toBe("plor_app");
  });

  it("seats eight who join at the same moment in eight colours, and the ninth and tenth watch", async () => {
    const seats = await Promise.all(Array.from({ length: LIVE_SEATS + 1 }, (_, i) => joinRoom(app, visitor(), code, `p${i}`)));
    const room = await view(host);
    const colours = room.players.map((p) => p.colour);
    expect(colours.slice(0, LIVE_SEATS).sort()).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(colours.slice(LIVE_SEATS)).toEqual([null, null]);
    expect(room).toMatchObject({ code, me: host.playerId, hostId: host.playerId, chat: [], listen: LISTEN });
    expect(room.players[0]).toEqual({ id: host.playerId, name: "Host", username: null, colour: 0, art: 0, away: false });
    // A watcher gets the seat of someone who leaves, in the colour they had.
    const [seat] = seats.filter((s) => room.players.find((p) => p.id === s.playerId)?.colour === 3);
    await leave(app, seat);
    const watcher = visitor();
    const late = await joinRoom(app, watcher, code, "late");
    expect((await view(late)).players.find((p) => p.id === late.playerId)?.colour).toBe(3);
  });

  it("gives the same seat back to someone who joins again, under the name they give", async () => {
    const v = visitor();
    const first = await joinRoom(app, v, code, "Ann");
    const [again, twice] = await Promise.all([joinRoom(app, v, code, "Bea"), joinRoom(app, v, code, "Bea")]);
    expect([again, twice]).toEqual([first, first]);
    expect((await view(first)).players.map((p) => [p.name, p.colour])).toEqual([["Host", 0], ["Bea", 1]]);
  });

  it("refuses a code that is no room when joining, and tells nothing about it otherwise", async () => {
    await expect(joinRoom(app, visitor(), code === "BBBB" ? "CCCC" : "BBBB", "Ann")).rejects.toEqual(refused("room_not_found"));
    await expect(requireSeat(app, visitor().hash, code)).rejects.toEqual(refused("no_seat"));
    await expect(requireSeat(app, visitor().hash, code === "BBBB" ? "CCCC" : "BBBB")).rejects.toEqual(refused("no_seat"));
  });

  it("lets only the host remove someone, for good, with their messages and drawing", async () => {
    const v = visitor();
    const ann = await joinRoom(app, v, code, "Ann");
    const bea = await joinRoom(app, visitor(), code, "Bea");
    await say(app, ann, "rude");
    await draw(app, ann, [[[1, 2]]]);
    await expect(removePlayer(app, bea, ann.playerId)).rejects.toEqual(refused("not_host"));
    await expect(removePlayer(app, host, host.playerId)).rejects.toEqual(refused("bad_request"));
    await removePlayer(app, host, ann.playerId);
    await expect(requireSeat(app, v.hash, code)).rejects.toEqual(refused("removed"));
    await expect(joinRoom(app, v, code, "Ann2")).rejects.toEqual(refused("removed"));
    const room = await view(host);
    expect(room.players.map((p) => p.name)).toEqual(["Host", "Bea"]);
    expect(room.chat).toEqual([]);
    expect(await drawingsFor(app, host)).toEqual({});
  });

  it("removes someone who has just left, and a leave or a join that crosses the removal doesn't undo it", async () => {
    const v = visitor();
    const ann = await joinRoom(app, v, code, "Ann");
    await leave(app, ann);
    await removePlayer(app, host, ann.playerId);
    await expect(joinRoom(app, v, code, "Ann")).rejects.toEqual(refused("removed"));
    // A leave that found its seat before the removal, and writes after it.
    await leave(app, ann);
    await expect(joinRoom(app, v, code, "Ann")).rejects.toEqual(refused("removed"));
    // Joins and removals at the same moment, many times: once the host's removal is through, the seat is gone for good.
    for (let i = 0; i < 20; i++) {
      const w = visitor();
      const bea = await joinRoom(app, w, code, "Bea");
      await Promise.allSettled([joinRoom(app, w, code, "Bea"), removePlayer(app, host, bea.playerId), joinRoom(app, w, code, "Bea")]);
      await expect(requireSeat(app, w.hash, code)).rejects.toEqual(refused("removed"));
    }
  });

  it("can't remove someone from another room", async () => {
    const other = await makeRoom(app, visitor(), "Other", "favorites");
    made.push(other);
    const v = visitor();
    const there = await joinRoom(app, v, other, "Ann");
    await removePlayer(app, host, there.playerId);
    expect(await requireSeat(app, v.hash, other)).toEqual(there);
  });

  it("refuses a removed account on another browser too", async () => {
    const { rows } = await admin.query<{ id: string }>("insert into auth.users (id, email) values (gen_random_uuid(), $1) returning id", [`${randomBytes(6).toString("hex")}@example.test`]);
    const userId = rows[0].id;
    try {
      const ann = await joinRoom(app, { ...visitor(), userId }, code, "Ann");
      await removePlayer(app, host, ann.playerId);
      await expect(joinRoom(app, { ...visitor(), userId }, code, "Ann")).rejects.toEqual(refused("removed"));
    } finally {
      await admin.query("delete from auth.users where id = $1", [userId]);
    }
  });

  it("passes the host on after 30 seconds, not before, to the one there longest who is there", async () => {
    const ann = await joinRoom(app, visitor(), code, "Ann");
    const bea = await joinRoom(app, visitor(), code, "Bea");
    await ago(ann, 40);
    await ago(host, 25);
    await stillHere(app, bea);
    expect((await view(bea)).hostId).toBe(host.playerId);
    await ago(host, 31);
    await Promise.all([stillHere(app, bea), stillHere(app, bea)]);
    const room = await view(bea);
    expect(room.hostId).toBe(bea.playerId);
    expect(room.players.map((p) => [p.name, p.away])).toEqual([["Host", true], ["Ann", true], ["Bea", false]]);
    // The first host comes back to the same seat, as a player.
    await stillHere(app, host);
    expect(await view(host)).toMatchObject({ hostId: bea.playerId, players: [{ name: "Host", away: false }, {}, {}] });
  });

  it("passes the host on at once when they leave, and to whoever comes when everyone has left", async () => {
    const annVisitor = visitor();
    const ann = await joinRoom(app, annVisitor, code, "Ann");
    await leave(app, host);
    expect((await view(ann)).hostId).toBe(ann.playerId);
    await expect(requireSeat(app, hostVisitor.hash, code)).rejects.toEqual(refused("no_seat"));
    await leave(app, ann);
    const back = await joinRoom(app, hostVisitor, code, "Host");
    expect(back).toEqual(host);
    expect((await view(back)).hostId).toBe(back.playerId);
  });

  it("holds names, drawings and chat, and nudges the room's topic with each change and nothing more", async () => {
    const { topic } = (await view(host)).listen;
    const sent = async () => (await admin.query<{ payload: object }>("select payload - 'id' as payload from realtime.messages where topic = $1", [topic])).rows.map((r) => r.payload);
    const ann = await joinRoom(app, visitor(), code, "Ann");
    await rename(app, ann, "Annie");
    await draw(app, ann, [[[1, 2], [3, 4]]]);
    await draw(app, ann, [[[5, 6]]]);
    await say(app, ann, "hiii");
    const room = await view(host);
    expect(room.players[1]).toMatchObject({ name: "Annie", art: 2 });
    expect(room.chat).toEqual([{ id: expect.any(Number), playerId: ann.playerId, name: "Annie", colour: 1, text: "hiii" }]);
    expect(await drawingsFor(app, host)).toEqual({ [ann.playerId]: { art: 2, drawing: [[[5, 6]]] } });
    expect(await sent()).toEqual(Array.from({ length: 5 }, () => ({ v: 1 })));
    // Someone who leaves keeps their words in the chat.
    await leave(app, ann);
    expect((await view(host)).chat).toHaveLength(1);
  });

  it("is deleted once a day has passed with nobody in it, when the next room is made", async () => {
    await admin.query("update private.live_room set created_at = now() - interval '2 days' where code = $1", [code]);
    made.push(await makeRoom(app, visitor(), "Next", "favorites"));
    expect(await requireSeat(app, hostVisitor.hash, code)).toEqual(host);
    await ago(host, 25 * 60 * 60);
    made.push(await makeRoom(app, visitor(), "Next", "favorites"));
    await expect(requireSeat(app, hostVisitor.hash, code)).rejects.toEqual(refused("no_seat"));
  });
});
