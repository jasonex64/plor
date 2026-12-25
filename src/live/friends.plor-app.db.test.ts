// Live rooms and a player's friends and groups, as plor_app really reads and writes them (docs/milestones/M33-33f-friends-in-live.md):
// who sees a friend's room, who can be asked in and by whom, and when an invite stands. The pool switches each connection
// to plor_app, as src/live/rooms.plor-app.db.test.ts does; the rooms and players made here are removed at the end.
import { randomBytes, randomUUID } from "node:crypto";
import { Pool } from "pg";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { newInviteCode } from "@/friends/friends";
import { hashKey } from "@/lib/auth-limits";
import { askable, askFriend, askGroup, countInvites, friendsRooms, ignoreInvite, invitesFor } from "./friends";
import { joinRoom, leave, makeRoom, removePlayer, requireSeat, type Seat, type Visitor } from "./rooms";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 2 });
const app = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 4, options: "-c role=plor_app" });
const codes: string[] = [];
const people: string[] = [];
afterAll(async () => {
  await admin.query("delete from private.live_room where code = any($1)", [codes]);
  await admin.query("delete from auth.users where id = any($1)", [people]);
  await admin.end();
  await app.end();
});

type Person = Visitor & { userId: string; name: string };
async function person(name: string): Promise<Person> {
  const userId = randomUUID();
  people.push(userId);
  const username = `${name}${userId.slice(0, 8)}`;
  await admin.query("insert into auth.users (id, email) values ($1, $2)", [userId, `${userId}@example.test`]);
  await admin.query("insert into private.profile (user_id, username) values ($1, $2)", [userId, username]);
  return { hash: hashKey(randomBytes(20).toString("base64url")), userId, name: username };
}
const befriend = (a: Person, b: Person) => admin.query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [a.userId, b.userId]);
const block = (a: Person, b: Person) => admin.query("insert into private.block (blocker, blocked) values ($1, $2)", [a.userId, b.userId]);
const quiet = (seat: Seat) => admin.query("update private.live_player set seen_at = now() - interval '31 seconds' where id = $1", [seat.playerId]);
const refused = (code: string) => expect.objectContaining({ code });
const as = (p: Person) => ({ username: p.name, name: p.name });

// Ann is in a room she made; Bo is her friend, Cy isn't.
let [ann, bo, cy]: Person[] = [];
let code = "";
let hers: Seat;
beforeEach(async () => {
  [ann, bo, cy] = await Promise.all(["ann", "bo", "cy"].map(person));
  await befriend(ann, bo);
  code = await makeRoom(app, ann, "Ann", "favorites");
  codes.push(code);
  hers = await requireSeat(app, ann.hash, code);
});

describe("a friend's room", () => {
  it("is seen by friends alone, with how many are there and whether a match is on", async () => {
    expect(await friendsRooms(app, bo.userId)).toEqual([{ code, players: 1, started: false, friends: [as(ann)] }]);
    expect(await friendsRooms(app, cy.userId)).toEqual([]);
    expect(await friendsRooms(app, ann.userId)).toEqual([]);
    await joinRoom(app, cy, code, "Cy");
    await admin.query("insert into private.live_match (room_id, seed, state, deadline) values ($1, $2, '{}', now())", [hers.roomId, "0".repeat(64)]);
    expect(await friendsRooms(app, bo.userId, ann.userId)).toEqual([{ code, players: 2, started: true, friends: [as(ann)] }]);
    expect(await friendsRooms(app, bo.userId, cy.userId)).toEqual([]);
  });

  it("is one room with every friend in it named", async () => {
    await befriend(bo, cy);
    await joinRoom(app, cy, code, "Cy");
    const [room, ...others] = await friendsRooms(app, bo.userId);
    expect(others).toEqual([]);
    expect(room.friends).toHaveLength(2);
    expect(room.friends).toEqual(expect.arrayContaining([as(ann), as(cy)]));
  });

  it("isn't shown after a block, whichever of the two made it", async () => {
    await block(ann, bo);
    expect(await friendsRooms(app, bo.userId)).toEqual([]);
    await befriend(ann, cy);
    expect(await friendsRooms(app, cy.userId)).toHaveLength(1);
    await block(cy, ann);
    expect(await friendsRooms(app, cy.userId)).toEqual([]);
  });

  it("is gone once the friend has left or gone quiet, and for a player removed from it", async () => {
    await quiet(hers);
    expect(await friendsRooms(app, bo.userId)).toEqual([]);
    await joinRoom(app, ann, code, "Ann");
    const his = await joinRoom(app, bo, code, "Bo");
    expect(await friendsRooms(app, bo.userId)).toHaveLength(1);
    await removePlayer(app, hers, his.playerId);
    expect(await friendsRooms(app, bo.userId)).toEqual([]);
    await leave(app, hers);
    expect(await friendsRooms(app, bo.userId)).toEqual([]);
  });
});

describe("asking in", () => {
  it("lists the player's friends, who is there and who has been asked, and not one the host removed", async () => {
    const mine = { userId: bo.userId, ...as(bo), favourite: false };
    expect(await askable(app, hers, ann.userId)).toEqual([{ ...mine, asked: false, here: false }]);
    await askFriend(app, hers, ann.userId, bo.userId);
    expect(await askable(app, hers, ann.userId)).toEqual([{ ...mine, asked: true, here: false }]);
    const his = await joinRoom(app, bo, code, "Bo");
    expect(await askable(app, hers, ann.userId)).toEqual([{ ...mine, asked: false, here: true }]);
    await removePlayer(app, hers, his.playerId);
    expect(await askable(app, hers, ann.userId)).toEqual([]);
    await askFriend(app, hers, ann.userId, bo.userId);
    expect(await invitesFor(app, bo.userId)).toEqual([]);
  });

  it("shows the friend who asked and the room, until they join", async () => {
    await askFriend(app, hers, ann.userId, bo.userId);
    expect(await invitesFor(app, bo.userId)).toEqual([{ code, players: 1, started: false, from: as(ann) }]);
    expect(await countInvites(app, bo.userId)).toBe(1);
    await leave(app, await joinRoom(app, bo, code, "Bo"));
    expect(await invitesFor(app, bo.userId)).toEqual([]);
  });

  it("asks back someone whose page went quiet, and doesn't show them the invite once they are back", async () => {
    const his = await joinRoom(app, bo, code, "Bo");
    await quiet(his);
    await askFriend(app, hers, ann.userId, bo.userId);
    expect(await countInvites(app, bo.userId)).toBe(1);
    await admin.query("update private.live_player set seen_at = now() where id = $1", [his.playerId]);
    expect(await countInvites(app, bo.userId)).toBe(0);
  });

  it("isn't shown to someone the host removes after they were asked", async () => {
    const his = await joinRoom(app, bo, code, "Bo");
    await quiet(his);
    await askFriend(app, hers, ann.userId, bo.userId);
    expect(await countInvites(app, bo.userId)).toBe(1);
    await removePlayer(app, hers, his.playerId);
    expect(await countInvites(app, bo.userId)).toBe(0);
    expect(await invitesFor(app, bo.userId)).toEqual([]);
  });

  it("is refused for someone who isn't a friend, and from a seat that isn't this account's", async () => {
    await expect(askFriend(app, hers, ann.userId, cy.userId)).rejects.toEqual(refused("not_friends"));
    await expect(askFriend(app, hers, bo.userId, ann.userId)).rejects.toEqual(refused("seat_not_yours"));
    await expect(askable(app, hers, bo.userId)).rejects.toEqual(refused("seat_not_yours"));
  });

  it("reaches everyone in a group of the player's but the player and anyone on either side of a block", async () => {
    const dee = await person("dee");
    const { rows } = await admin.query<{ id: string }>(
      `with g as (insert into private.player_group (name, creator_id, invite_code) values ('Live', $1, $2) returning id),
            m as (insert into private.group_member (group_id, user_id) select id, u from g, unnest($3::uuid[]) as u)
       select id from g`,
      [cy.userId, newInviteCode(), [ann, bo, cy, dee].map((p) => p.userId)],
    );
    await block(dee, ann);
    await askGroup(app, hers, ann.userId, rows[0].id);
    expect(await Promise.all([ann, bo, cy, dee].map((p) => countInvites(app, p.userId)))).toEqual([0, 1, 1, 0]);
    // A block made after the invite hides it too.
    await block(cy, ann);
    expect(await countInvites(app, cy.userId)).toBe(0);
    await admin.query("delete from private.group_member where group_id = $1 and user_id = $2", [rows[0].id, ann.userId]);
    await expect(askGroup(app, hers, ann.userId, rows[0].id)).rejects.toEqual(refused("group_not_found"));
  });

  it("ends when the invite is ignored, or whoever sent it leaves; asked again by another, it is theirs", async () => {
    await askFriend(app, hers, ann.userId, bo.userId);
    await ignoreInvite(app, bo.userId, code);
    expect(await countInvites(app, bo.userId)).toBe(0);
    await askFriend(app, hers, ann.userId, bo.userId);
    await befriend(bo, cy);
    const theirs = await joinRoom(app, cy, code, "Cy");
    await leave(app, hers);
    expect(await countInvites(app, bo.userId)).toBe(0);
    await askFriend(app, theirs, cy.userId, bo.userId);
    expect(await invitesFor(app, bo.userId)).toEqual([{ code, players: 1, started: false, from: as(cy) }]);
  });
});
