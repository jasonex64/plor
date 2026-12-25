// The shop of frames against the local stack (run with `npm run test:db`; docs/milestones/M34-dabloons.md, 34d): what buying
// and wearing do as plor_app, with its own grants and policies, and who sees a frame. Buying is a transaction of its own, so these commit, and remove what they wrote.
import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, describe, expect, it } from "vitest";
import { FRAME_PRICES } from "@/config/tunables";
import { getGroupLeaderboard, getLeaderboard, getYesterdayBoard, type Leaderboard, type OverallBoard } from "@/friends/leaderboard";
import { getPlayer } from "@/friends/players";
import { getMe } from "@/game/me";
import { GAME, OVERALL } from "@/platform/game";
import { collectDabloons } from "./dabloons";
import { buyFrame, getShop, wearFrame } from "./shop";
import { localStack } from "../../scripts/slot.ts";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 2 });
const app = new Pool({ connectionString: localStack().adminDatabaseUrl, options: "-c role=plor_app", max: 4 });
const made: string[] = [];
afterAll(async () => {
  await admin.query("delete from auth.users where id = any($1::uuid[])", [made]);
  await admin.end();
  await app.end();
});

// What fn writes, in one transaction.
async function together<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await admin.connect();
  try {
    await client.query("begin");
    const made = await fn(client);
    await client.query("commit");
    return made;
  } finally {
    await client.query("rollback");
    client.release();
  }
}

// A player with a username and this many dabloons, paid on a day long before the launch.
async function player(dabloons: number): Promise<{ id: string; username: string }> {
  const id = randomUUID();
  const username = `f${id.replaceAll("-", "").slice(0, 15)}`;
  made.push(id);
  await admin.query("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
  await admin.query("insert into private.profile (user_id, username) values ($1, $2)", [id, username]);
  if (dabloons > 0) await admin.query("insert into private.dabloon_ledger (user_id, reason, day, amount) values ($1, 'daily', '2001-03-05', $2)", [id, dabloons]);
  return { id, username };
}

describe("buying a frame", () => {
  it("takes its price off the balance, everywhere the balance shows, and wears it", async () => {
    const { id } = await player(FRAME_PRICES.common + 30);
    expect(await getShop(app, id)).toEqual({ balance: FRAME_PRICES.common + 30, owned: [], worn: null });
    expect(await buyFrame(app, id, "ticket")).toEqual({ balance: 30, owned: ["ticket"], worn: "ticket" });
    expect(await getShop(app, id)).toEqual({ balance: 30, owned: ["ticket"], worn: "ticket" });
    expect((await collectDabloons(app, id)).balance).toBe(30);
  });

  it("is refused, and changes nothing, without enough dabloons, for a frame already owned, or for one there isn't", async () => {
    const { id } = await player(FRAME_PRICES.common * 2 + FRAME_PRICES.rare - 1);
    await buyFrame(app, id, "ticket");
    await buyFrame(app, id, "tape");
    const before = await getShop(app, id);
    expect(before.balance).toBe(FRAME_PRICES.rare - 1);
    await expect(buyFrame(app, id, "neon")).rejects.toMatchObject({ code: "not_enough_dabloons" });
    await expect(buyFrame(app, id, "ticket")).rejects.toMatchObject({ code: "frame_owned" });
    await expect(buyFrame(app, id, "crown")).rejects.toMatchObject({ code: "unknown_frame" });
    expect(await getShop(app, id)).toEqual(before);
  });

  it("twice at once, with dabloons for one, buys one", async () => {
    const { id } = await player(FRAME_PRICES.common);
    // Both are held at the player's profile until they have both begun.
    const holder = await admin.connect();
    try {
      await holder.query("begin");
      await holder.query("select from private.profile where user_id = $1 for no key update", [id]);
      const both = Promise.allSettled([buyFrame(app, id, "ticket"), buyFrame(app, id, "tape")]);
      await expect
        .poll(async () => (await admin.query("select from pg_stat_activity where wait_event_type = 'Lock' and query like '%for no key update%'")).rowCount)
        .toBe(2);
      await holder.query("commit");
      expect((await both).map((r) => r.status).sort()).toEqual(["fulfilled", "rejected"]);
    } finally {
      await holder.query("rollback");
      holder.release();
    }
    const shop = await getShop(app, id);
    expect(shop.balance).toBe(0);
    expect(shop.owned).toHaveLength(1);
  });
});

describe("wearing a frame", () => {
  it("changes to another bought one or none, and is refused for one not bought", async () => {
    const { id } = await player(FRAME_PRICES.common * 2);
    await buyFrame(app, id, "ticket");
    await buyFrame(app, id, "tape");
    expect((await wearFrame(app, id, "ticket")).worn).toBe("ticket");
    await expect(wearFrame(app, id, "gilded")).rejects.toMatchObject({ code: "frame_not_owned" });
    expect((await getShop(app, id)).worn).toBe("ticket");
    expect((await wearFrame(app, id, null)).worn).toBeNull();
  });

  it("shows it to a friend and a group member on every board and profile, and to the player", async () => {
    const [me, friend, member] = [await player(FRAME_PRICES.common), await player(0), await player(0)];
    await buyFrame(app, me.id, "ticket");
    // Friends and members since long ago, and accounts as old, so every board lists them.
    await admin.query("update private.profile set created_at = '2001-03-05' where user_id = any($1::uuid[])", [made]);
    await admin.query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [me.id, friend.id]);
    const group = await together(async (client) => {
      // The creator is a member too, checked as the transaction ends (player_group_creator_is_member).
      const { rows } = await client.query<{ id: string }>("insert into private.player_group (name, creator_id, invite_code) values ('Frames', $1, $2) returning id", [
        me.id,
        randomUUID().replaceAll("-", "").slice(0, 10),
      ]);
      await client.query("insert into private.group_member (group_id, user_id, joined_at) values ($1, $2, '2001-03-05'), ($1, $3, '2001-03-05') on conflict (group_id, user_id) do update set joined_at = excluded.joined_at", [rows[0].id, me.id, member.id]);
      return rows[0].id;
    });

    // Each player's frame, by username, on every list of these boards.
    const worn = (...boards: (Leaderboard | OverallBoard)[]) =>
      boards.flatMap((b) => [b.thisWeek.entries, b.lastWeek.entries]).map((entries) => Object.fromEntries(entries.map((e) => [e.username, e.frame])));
    for (const seen of worn(await getLeaderboard(app, friend.id, GAME.id), await getLeaderboard(app, friend.id, OVERALL.id)))
      expect(seen).toEqual({ [me.username]: "ticket", [friend.username]: null });
    for (const seen of worn(await getGroupLeaderboard(app, member.id, group, GAME.id))) expect(seen).toEqual({ [me.username]: "ticket", [member.username]: null });
    const yesterday = await getYesterdayBoard(app, friend.id, null, GAME.id);
    expect(yesterday.entries.find((e) => e.username === me.username)?.frame).toBe("ticket");
    expect((await getPlayer(app, friend.id, me.username)).frame).toBe("ticket");
    expect((await getMe(app, me.id)).frame).toBe("ticket");
  });
});
