// Groups and their members (docs/milestones/M10-groups.md, 10b; G1, G6, G8). The database keeps the rules: the name
// format, the invite code's shape, the creator always a member, the caps and the creator handover
// (supabase/migrations/20261028140000_baseline.sql). The routes pass only the verified player's ID.
import { DatabaseError, type Pool } from "pg";
import { newInviteCode, UUID, type FriendWithId } from "@/friends/friends";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { log } from "@/lib/log";
import { STATUS } from "@/lib/status";

export type GroupSummary = { id: string; name: string };
// A group in the player's own list: starred marks their one default group (M24 24a); members is how many are in it (M42).
export type ListedGroup = GroupSummary & { starred: boolean; members: number };
// A member as the others see them (G3): the ID identifies them (the creator removes by it), and the name shown is the
// display name if set (M07 7a).
export type Member = FriendWithId & { creator: boolean };
// creator says whether the viewer is the creator, which decides the controls the page shows (G1).
export type Group = GroupSummary & { inviteCode: string; creator: boolean; startedOn: string; members: Member[] };

// A group ID from a link or a request body. Anything that can't be one is the same 404 as a group the player isn't in.
export function readGroupId(input: unknown): string {
  if (typeof input !== "string" || !UUID.test(input)) throw new AppError("group_not_found", STATUS.notFound);
  return input;
}

// Trimmed and in NFC, the form the database requires, as display names (M07 D1); the database checks the rest (G11).
export function readGroupName(input: unknown): string {
  if (typeof input !== "string" || input.includes("\0")) throw new AppError("group_name_invalid", STATUS.badRequest);
  return input.normalize("NFC").trim();
}

// The group and its first member, the creator, in one statement: the database checks the creator is a member when
// it commits.
export async function createGroup(db: Db, userId: string, name: string): Promise<GroupSummary> {
  try {
    const { rows } = await db.query<GroupSummary>(
      `with g as (insert into private.player_group (name, creator_id, invite_code) values ($2, $1, $3) returning id, name),
            m as (insert into private.group_member (group_id, user_id) select id, $1 from g)
       select id, name from g`,
      [userId, name, newInviteCode()],
    );
    return rows[0];
  } catch (err) {
    throw groupError(err);
  }
}

export async function listGroups(db: Db, userId: string): Promise<ListedGroup[]> {
  const { rows } = await db.query<ListedGroup>(
    `select g.id, g.name, m.starred, (select count(*)::int from private.group_member all_in where all_in.group_id = g.id) as members
     from private.group_member m join private.player_group g on g.id = m.group_id
     where m.user_id = $1 order by lower(g.name), g.id`,
    [userId],
  );
  return rows;
}

// The group the Groups tab opens (M24 24b, answer 9): the player's starred one, or with no star the first they joined;
// null for a player in no group.
export async function defaultGroupId(db: Db, userId: string): Promise<string | null> {
  const { rows } = await db.query<{ id: string }>(
    "select group_id as id from private.group_member where user_id = $1 order by starred desc, joined_at, group_id limit 1",
    [userId],
  );
  return rows[0]?.id ?? null;
}

// A group the player is in, with its members and invite code, which every member may share (G1).
export async function getGroup(db: Db, userId: string, groupId: string): Promise<Group> {
  const { rows } = await db.query<Group>(
    `select g.id, g.name, g.invite_code as "inviteCode", g.creator_id = $1 as creator,
            -- The Pacific day it was made, as the games' days are (inbox #233).
            to_char(g.created_at at time zone 'America/Los_Angeles', 'YYYY-MM-DD') as "startedOn",
            (select json_agg(json_build_object('userId', p.user_id, 'username', p.username, 'name', coalesce(p.display_name, p.username::text),
                                               'creator', m.user_id = g.creator_id)
                             order by lower(coalesce(p.display_name, p.username::text)), p.username)
             from private.group_member m join private.profile p using (user_id) where m.group_id = g.id) as members
     from private.player_group g
     where g.id = $2 and exists (select from private.group_member where group_id = g.id and user_id = $1)`,
    [userId, groupId],
  );
  if (!rows[0]) throw new AppError("group_not_found", STATUS.notFound);
  return rows[0];
}

// Sets or clears the player's one star, their default group (M24 24a; the human, 2026-11-25: "Just one star: the
// default"). A move clears the old star and sets the new one in one transaction, the clear first because the database
// allows one star at any moment (group_member_one_star), so a refused move leaves the star where it was. A group the
// player isn't in is the group page's 404. Only the player's own memberships are named, so nobody else's star moves.
export async function setGroupStar(pool: Pool, userId: string, groupId: string, starred: boolean): Promise<void> {
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("begin");
    if (starred) {
      await client.query("update private.group_member set starred = false where user_id = $1 and starred and group_id <> $2", [userId, groupId]);
    }
    const { rowCount } = await client.query("update private.group_member set starred = $3 where user_id = $1 and group_id = $2", [userId, groupId, starred]);
    if (rowCount === 0) throw new AppError("group_not_found", STATUS.notFound);
    await client.query("commit");
  } catch (err) {
    // As in setReaction (src/reactions/reactions.ts): a rollback that fails too leaves the connection in an unknown
    // state, so it's logged and the client destroyed.
    try {
      await client.query("rollback");
    } catch (rollbackErr) {
      broken = true;
      log.error("rollback failed", { error: String(rollbackErr) });
    }
    // Two moves by one player at the same moment: the later one meets the earlier one's star.
    if (err instanceof DatabaseError && err.code === "23505" && err.constraint === "group_member_one_star") throw new AppError("busy", STATUS.conflict);
    throw err;
  } finally {
    client.release(broken);
  }
}

// Which group a code opens, for the join page to ask "Join <name>?".
export async function findGroupByCode(db: Db, code: string): Promise<GroupSummary> {
  const { rows } = await db.query<GroupSummary>("select id, name from private.player_group where invite_code = $1", [code]);
  if (!rows[0]) throw new AppError("invite_invalid", STATUS.notFound);
  return rows[0];
}

export async function joinGroup(db: Db, userId: string, code: string): Promise<GroupSummary> {
  try {
    const { rows } = await db.query<GroupSummary>(
      `with g as (select id, name from private.player_group where invite_code = $2),
            m as (insert into private.group_member (group_id, user_id) select id, $1 from g returning group_id)
       select g.id, g.name from g join m on m.group_id = g.id`,
      [userId, code],
    );
    if (!rows[0]) throw new AppError("invite_invalid", STATUS.notFound);
    return rows[0];
  } catch (err) {
    throw groupError(err);
  }
}

// Locks the group before the membership a statement deletes. A membership row is locked only when it is deleted,
// after the join with this has run, so the group always comes first; otherwise a creator handing the group to a
// member who is leaving at the same moment deadlocks with them (10b review: the handover's commit waits on that
// member's row while they wait on the group).
export const LOCK_GROUP = "with locked as materialized (select id from private.player_group where id = $2 for update)";

// Any member may leave; a creator who leaves hands the group on, and the last member deletes it (G6, in the database).
export async function leaveGroup(db: Db, userId: string, groupId: string): Promise<void> {
  let rowCount: number | null;
  try {
    ({ rowCount } = await db.query(
      `${LOCK_GROUP} delete from private.group_member m using locked where m.group_id = locked.id and m.user_id = $1`,
      [userId, groupId],
    ));
  } catch (err) {
    // The leave deletes the member's comments and the reactions on them, so it can meet a reaction being replaced, and
    // the database stops one of the two (40P01; 19b).
    if (err instanceof DatabaseError && err.code === "40P01") throw new AppError("busy", STATUS.conflict);
    throw err;
  }
  if (rowCount === 0) throw new AppError("group_not_found", STATUS.notFound);
}

// The creator's powers (G1). Each checks first, so a member who isn't the creator gets 403 and anyone else 404, and
// each change repeats the creator condition, so a handover between the check and the change can't let it through.
async function checkCreator(db: Db, userId: string, groupId: string): Promise<void> {
  const { rows } = await db.query<{ creator: boolean }>(
    `select g.creator_id = $1 as creator from private.player_group g
     join private.group_member m on m.group_id = g.id and m.user_id = $1 where g.id = $2`,
    [userId, groupId],
  );
  if (!rows[0]) throw new AppError("group_not_found", STATUS.notFound);
  if (!rows[0].creator) throw new AppError("not_creator", STATUS.forbidden);
}

export async function renameGroup(db: Db, userId: string, groupId: string, name: string): Promise<void> {
  await checkCreator(db, userId, groupId);
  try {
    const { rowCount } = await db.query("update private.player_group set name = $3 where id = $2 and creator_id = $1", [userId, groupId, name]);
    if (rowCount === 0) throw new AppError("not_creator", STATUS.forbidden);
  } catch (err) {
    throw groupError(err);
  }
}

// A new code, so the old link stops working.
export async function resetGroupInvite(db: Db, userId: string, groupId: string): Promise<string> {
  await checkCreator(db, userId, groupId);
  const { rows } = await db.query<{ code: string }>(
    "update private.player_group set invite_code = $3 where id = $2 and creator_id = $1 returning invite_code as code",
    [userId, groupId, newInviteCode()],
  );
  if (!rows[0]) throw new AppError("not_creator", STATUS.forbidden);
  return rows[0].code;
}

// The creator removes another member; leaving is how the creator goes.
export async function removeMember(db: Db, userId: string, groupId: string, memberId: string): Promise<void> {
  await checkCreator(db, userId, groupId);
  const { rowCount } = await db.query(
    `${LOCK_GROUP} delete from private.group_member m using locked, private.player_group g
     where g.id = locked.id and g.creator_id = $1 and m.group_id = g.id and m.user_id = $3::uuid and m.user_id <> $1`,
    [userId, groupId, memberId],
  );
  if (rowCount === 0) throw new AppError("member_not_found", STATUS.notFound);
}

export async function deleteGroup(db: Db, userId: string, groupId: string): Promise<void> {
  await checkCreator(db, userId, groupId);
  const { rowCount } = await db.query("delete from private.player_group where id = $2 and creator_id = $1", [userId, groupId]);
  if (rowCount === 0) throw new AppError("not_creator", STATUS.forbidden);
}

// Maps the rule a rejected write broke to the player-facing error; anything else is rethrown as is.
export function groupError(err: unknown): unknown {
  if (!(err instanceof DatabaseError)) return err;
  if (err.code === "23514" && err.constraint === "player_group_name_format") return new AppError("group_name_invalid", STATUS.badRequest);
  if (err.code === "23505" && err.constraint === "group_member_pkey") return new AppError("already_member", STATUS.conflict);
  // The group was deleted between the join's read and its insert (19b): the group page's 404.
  if (err.code === "23503" && err.constraint === "group_member_group_id_fkey") return new AppError("group_not_found", STATUS.notFound);
  if (err.code === "OB009") return new AppError("group_full", STATUS.conflict);
  if (err.code === "OB010") return new AppError("too_many_groups", STATUS.conflict);
  return err;
}
