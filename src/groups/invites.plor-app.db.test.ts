// Group invites' database work as plor_app really does it, with its grants and policies (docs/milestones/M37-group-invites.md),
// as src/groups/groups.plor-app.db.test.ts does for groups; and a join and its inviter's leaving at the same moment.
import { randomUUID } from "node:crypto";
import { Pool, type PoolClient } from "pg";
import { afterAll, expect, it } from "vitest";
import { AppError } from "@/lib/http";
import { localStack } from "../../scripts/slot.ts";
import { blockPlayer, unblockPlayer } from "@/friends/requests";
import { createGroup, getGroup, joinGroup, leaveGroup } from "./groups";
import { acceptInvite, cancelInvite, declineInvite, listInvitable, listInvited, listInvites, sendInvite } from "./invites";

const admin = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 4 });

afterAll(async () => {
  await admin.end();
});

const name = (id: string) => `i${id.slice(0, 8)}`;
async function makePlayers(db: Pool | PoolClient, n: number): Promise<string[]> {
  const ids = Array.from({ length: n }, () => randomUUID());
  for (const id of ids) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${id}@example.test`]);
    await db.query("insert into private.profile (user_id, username) values ($1, $2)", [id, name(id)]);
  }
  return ids;
}

it("sends, lists, cancels, declines and accepts as plor_app, and a join by the link answers an invite", async () => {
  const client = await admin.connect();
  try {
    await client.query("begin");
    const [a, b, c] = await makePlayers(client, 3);
    await client.query("set local role plor_app");
    const group = await createGroup(client, a, "App Club");
    await sendInvite(client, a, group.id, name(b));
    expect(await listInvited(client, a, group.id)).toEqual([{ username: name(b), name: name(b) }]);
    await cancelInvite(client, a, group.id, name(b));
    await sendInvite(client, a, group.id, name(b));
    await declineInvite(client, b, group.id);
    await sendInvite(client, a, group.id, name(b));
    expect(await listInvites(client, b)).toEqual([{ ...group, from: { username: name(a), name: name(a) } }]);
    expect(await acceptInvite(client, b, group.id)).toEqual(group);
    await sendInvite(client, b, group.id, name(c));
    expect(await listInvitable(client, b, c)).toEqual([{ ...group, state: "invited" }]);
    await joinGroup(client, c, (await getGroup(client, a, group.id)).inviteCode);
    await client.query("reset role");
    expect((await client.query("select from private.group_invite where group_id = $1", [group.id])).rowCount).toBe(0);
  } finally {
    await client.query("rollback");
    client.release();
  }
});

// The join takes the group's lock before the invite's row, as the leave does; the other way round, Postgres would stop one
// of the two as a deadlock (40P01).
it("a join and its inviter's leaving at the same moment both finish, and the join goes in only while the invite stands", async () => {
  const ids: string[] = [];
  try {
    for (let round = 0; round < 20; round++) {
      const [a, b, c] = await makePlayers(admin, 3);
      ids.push(a, b, c);
      const group = await createGroup(admin, a, "Race");
      await joinGroup(admin, b, (await getGroup(admin, a, group.id)).inviteCode);
      await sendInvite(admin, b, group.id, name(c));
      const [joined, left] = await Promise.allSettled([acceptInvite(admin, c, group.id), leaveGroup(admin, b, group.id)]);
      expect(left.status).toBe("fulfilled");
      if (joined.status === "rejected") expect((joined.reason as AppError).code).toBe("group_invite_not_found");
      const members = (await getGroup(admin, a, group.id)).members.map((m) => m.userId);
      expect(members.includes(c)).toBe(joined.status === "fulfilled");
    }
  } finally {
    await admin.query("delete from auth.users where id = any($1)", [ids]);
  }
});

it("blocks and unblocks still run as plor_app with the invites they take back", async () => {
  const [a, b] = await makePlayers(admin, 2);
  const app = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1, options: "-c role=plor_app" });
  try {
    const group = await createGroup(app, a, "Blocks");
    await sendInvite(app, a, group.id, name(b));
    await blockPlayer(app, a, name(b));
    expect(await listInvited(app, a, group.id)).toEqual([]);
    await unblockPlayer(app, a, name(b));
    await blockPlayer(app, b, name(a));
    await sendInvite(app, a, group.id, name(b));
    expect(await listInvites(app, b)).toEqual([]);
    await unblockPlayer(app, b, name(a));
    expect(await listInvited(app, a, group.id)).toEqual([]);
  } finally {
    await app.end();
    await admin.query("delete from auth.users where id = any($1)", [[a, b]]);
  }
});
