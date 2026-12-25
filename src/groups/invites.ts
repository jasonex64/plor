// Invites to a group (docs/milestones/M37-group-invites.md): a member invites a player by username, who joins or declines.
// An invite is a pending row: joining, declining or cancelling deletes it. The database keeps one per group, inviter and
// player, ends a member's invites with their membership, and answers every invite to a group once the player joins it,
// however they do (supabase/migrations/20261225110000_group_invites.sql). As with friend requests, a player's block is never
// told to the player they blocked: the invite is stored and the blocker's reads leave it out.
import { DatabaseError } from "pg";
import { blockedSql, friendsSql, memberSql } from "@/friends/circle";
import type { Friend } from "@/friends/friends";
import { takeAttempt } from "@/lib/auth-limits";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { groupError, LOCK_GROUP, type GroupSummary } from "./groups";

// An invite waiting for the player's answer: the group, and who invited them first.
export type GroupInvite = GroupSummary & { from: Friend };
// One of the viewer's groups, as another player's profile offers it.
export type InvitableGroup = GroupSummary & { state: "none" | "invited" | "member" };

const inviteNotFound = () => new AppError("group_invite_not_found", STATUS.notFound);

// Any member may invite, as any member may share the group's link (M10 G1). A repeat changes nothing. Naming a username
// tells whether it exists, so each one counts against the player's lookups unless it is a friend's, as opening a profile
// does (src/friends/players.ts).
export async function sendInvite(db: Db, userId: string, groupId: string, username: string): Promise<void> {
  const { rows } = await db.query<{ them: string | null; friend: boolean; blocking: boolean; member: boolean }>(
    `select p.user_id as them, ${friendsSql("$1", "p.user_id")} as friend,
            exists (select from private.block k where k.blocker = $1 and k.blocked = p.user_id) as blocking,
            exists (select from private.group_member t where t.group_id = $2 and t.user_id = p.user_id) as member
     from private.group_member me left join private.profile p on p.username = $3
     where me.group_id = $2 and me.user_id = $1`,
    [userId, groupId, username],
  );
  if (!rows[0]) throw new AppError("group_not_found", STATUS.notFound);
  const { them, friend, blocking, member } = rows[0];
  if (!friend) await takeAttempt(db, "lookup", userId);
  if (!them) throw new AppError("player_not_found", STATUS.notFound);
  // The player themself is a member too.
  if (member) throw new AppError("player_in_group", STATUS.conflict);
  if (blocking) throw new AppError("unblock_first", STATUS.conflict);
  try {
    await db.query("insert into private.group_invite (group_id, inviter, invitee) values ($2, $1, $3) on conflict do nothing", [userId, groupId, them]);
  } catch (err) {
    // The inviter left, was removed or lost the group between the two statements.
    if (err instanceof DatabaseError && err.code === "23503" && err.constraint === "group_invite_inviter_member") throw new AppError("group_not_found", STATUS.notFound);
    throw err;
  }
}

export async function cancelInvite(db: Db, userId: string, groupId: string, username: string): Promise<void> {
  const { rowCount } = await db.query(
    `delete from private.group_invite i using private.profile p
     where p.username = $3 and i.group_id = $2 and i.inviter = $1 and i.invitee = p.user_id`,
    [userId, groupId, username],
  );
  if (!rowCount) throw inviteNotFound();
}

// The player's own invites to this group that wait for an answer, one to a player who blocked them included.
export async function listInvited(db: Db, userId: string, groupId: string): Promise<Friend[]> {
  const { rows } = await db.query<Friend>(
    `select p.username, coalesce(p.display_name, p.username::text) as name
     from private.group_invite i join private.profile p on p.user_id = i.invitee
     where i.group_id = $2 and i.inviter = $1 and not ${memberSql("i.invitee", "i.group_id")}
     order by lower(coalesce(p.display_name, p.username::text)), p.username`,
    [userId, groupId],
  );
  return rows;
}

// The invites to the player $1 that they can see, alias i: none from a player on either side of a block with them.
const TO_ME = `i.invitee = $1 and not ${blockedSql("$1", "i.inviter")}`;

// One line per group, however many members invited the player, oldest invite first.
export async function listInvites(db: Db, userId: string): Promise<GroupInvite[]> {
  const { rows } = await db.query<GroupInvite>(
    `select g.id, g.name, json_build_object('username', p.username, 'name', coalesce(p.display_name, p.username::text)) as "from"
     from (select distinct on (i.group_id) i.group_id, i.inviter, i.created_at from private.group_invite i
           where ${TO_ME} and not ${memberSql("$1", "i.group_id")} order by i.group_id, i.created_at, i.inviter) f
     join private.player_group g on g.id = f.group_id
     join private.profile p on p.user_id = f.inviter
     order by f.created_at, g.id`,
    [userId],
  );
  return rows;
}

// Joins on an invite. The group is locked first, as a leave does (src/groups/groups.ts, LOCK_GROUP): a member who is
// leaving holds it while their invites go. Taking the invite and joining are one statement, so an invite cancelled at the
// same moment lets nobody in, and a refused join (a full group) leaves it waiting.
export async function acceptInvite(db: Db, userId: string, groupId: string): Promise<GroupSummary> {
  try {
    const { rows } = await db.query<GroupSummary>(
      `${LOCK_GROUP},
            i as (delete from private.group_invite i using locked where i.group_id = locked.id and ${TO_ME} returning i.group_id),
            m as (insert into private.group_member (group_id, user_id) select distinct group_id, $1::uuid from i returning group_id)
       select g.id, g.name from private.player_group g join m on m.group_id = g.id`,
      [userId, groupId],
    );
    if (!rows[0]) throw inviteNotFound();
    return rows[0];
  } catch (err) {
    throw groupError(err);
  }
}

// The inviters aren't told, as a declined friend request's sender isn't (M17 answer 17); an invite hidden by a block stays.
export async function declineInvite(db: Db, userId: string, groupId: string): Promise<void> {
  const { rowCount } = await db.query(`delete from private.group_invite i where i.group_id = $2 and ${TO_ME}`, [userId, groupId]);
  if (!rowCount) throw inviteNotFound();
}

// The viewer's groups, with how the other player stands to each, for that player's profile. It says nothing the viewer
// can't see on the groups' own pages.
export async function listInvitable(db: Db, viewerId: string, playerId: string): Promise<InvitableGroup[]> {
  const { rows } = await db.query<InvitableGroup>(
    `select g.id, g.name,
            case when ${memberSql("$2", "g.id")} then 'member'
                 when exists (select from private.group_invite i where i.group_id = g.id and i.inviter = $1 and i.invitee = $2) then 'invited'
                 else 'none' end as state
     from private.group_member m join private.player_group g on g.id = m.group_id
     where m.user_id = $1 order by lower(g.name), g.id`,
    [viewerId, playerId],
  );
  return rows;
}
