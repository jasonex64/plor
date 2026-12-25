// Live rooms and the people a player knows (docs/milestones/M33-33f-friends-in-live.md): which friends are in a room now,
// who asks the player into one, and asking a friend or a group. A friend is in a room while their page there is heard from.
import { LIVE_GONE_SECONDS } from "@/config/tunables";
import { blockedSql, friendsSql, groupCircleSql } from "@/friends/circle";
import type { Friend, ListedFriend } from "@/friends/friends";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { AWAY, type Seat } from "./rooms";

// A room as someone outside it is told of it: its code, how many are in it, and whether a match is on.
export type OpenRoom = { code: string; players: number; started: boolean };
// friends: those of the viewer's friends who are in it.
export type FriendsRoom = OpenRoom & { friends: Friend[] };
// from: who asked the viewer in.
export type RoomInvite = OpenRoom & { from: Friend };
// Someone the player in a room may ask in. asked: they have been, and not answered yet; here: they are in the room.
export type Askable = ListedFriend & { asked: boolean; here: boolean };

// p is the player's row and $2 LIVE_GONE_SECONDS, as AWAY has them.
const PRESENT = `p.gone is null and not (${AWAY})`;
const ROOM = `r.code, (select count(*) from private.live_player p where p.room_id = r.id and ${PRESENT})::int as players,
       exists (select from private.live_match m where m.room_id = r.id and m.ended_at is null) as started`;
// Whether a player, by their user ID, is in the room, or was removed from it.
const inRoom = (room: string, user: string) => `exists (select from private.live_player p where p.room_id = ${room} and p.user_id = ${user} and ${PRESENT})`;
const removedFrom = (room: string, user: string) => `exists (select from private.live_player t where t.room_id = ${room} and t.user_id = ${user} and t.gone = 'removed')`;
const NAME = "coalesce(f.display_name, f.username::text)";

// The rooms the viewer's friends are in, the newest first; none the viewer was removed from. friend: only that one's.
export async function friendsRooms(db: Db, viewerId: string, friend: string | null = null): Promise<FriendsRoom[]> {
  const { rows } = await db.query<FriendsRoom>(
    `select ${ROOM}, there.friends
     from (select p.room_id, json_agg(distinct jsonb_build_object('username', f.username, 'name', ${NAME})) as friends
           from private.live_player p join private.profile f on f.user_id = p.user_id
           where ${PRESENT} and ${friendsSql("$1", "p.user_id")} and ($3::uuid is null or p.user_id = $3)
           group by p.room_id) as there
     join private.live_room r on r.id = there.room_id
     where not ${removedFrom("r.id", "$1")}
     order by r.id desc`,
    [viewerId, LIVE_GONE_SECONDS, friend],
  );
  return rows;
}

// An invite counts while whoever sent it is in the room and the player asked isn't, neither has blocked the other,
// and the host hasn't removed the player asked.
const STANDING = `private.live_invite i join private.live_player p on p.id = i.sent_by
     where i.user_id = $1 and p.user_id is not null and ${PRESENT} and not ${blockedSql("$1", "p.user_id")} and not ${inRoom("i.room_id", "$1")} and not ${removedFrom("i.room_id", "$1")}`;

export async function invitesFor(db: Db, userId: string): Promise<RoomInvite[]> {
  const { rows } = await db.query<RoomInvite>(
    `select ${ROOM}, jsonb_build_object('username', f.username, 'name', ${NAME}) as "from"
     from (select i.room_id, i.at, p.user_id from ${STANDING}) as asked
     join private.live_room r on r.id = asked.room_id join private.profile f on f.user_id = asked.user_id
     order by asked.at desc, r.id desc`,
    [userId, LIVE_GONE_SECONDS],
  );
  return rows;
}

export async function countInvites(db: Db, userId: string): Promise<number> {
  const { rows } = await db.query<{ count: number }>(`select count(*)::int as count from ${STANDING}`, [userId, LIVE_GONE_SECONDS]);
  return rows[0].count;
}

export async function ignoreInvite(db: Db, userId: string, code: string): Promise<void> {
  await db.query("delete from private.live_invite i using private.live_room r where i.user_id = $1 and r.id = i.room_id and r.code = $2", [userId, code]);
}

// The account asking must be the one that took the seat, as an invite carries its name: a browser signed in since, or
// signed in as someone else, joins again first.
async function requireOwnSeat(db: Db, seat: Seat, userId: string): Promise<void> {
  const { rowCount } = await db.query("select from private.live_player where id = $1 and user_id = $2", [seat.playerId, userId]);
  if (!rowCount) throw new AppError("seat_not_yours", STATUS.forbidden);
}

// The player's friends, their favourites first, but for those the host removed.
export async function askable(db: Db, seat: Seat, userId: string): Promise<Askable[]> {
  await requireOwnSeat(db, seat, userId);
  const { rows } = await db.query<Askable>(
    `select f.user_id as "userId", f.username, ${NAME} as name, case when s.user_a = $1 then s.favourite_of_a else s.favourite_of_b end as favourite,
       exists (select from private.live_invite i where i.room_id = $3 and i.user_id = f.user_id) as asked,
       ${inRoom("$3", "f.user_id")} as here
     from private.friendship s join private.profile f on f.user_id = case when s.user_a = $1 then s.user_b else s.user_a end
     where $1 in (s.user_a, s.user_b)
       and not ${removedFrom("$3", "f.user_id")}
     order by favourite desc, lower(${NAME}), f.username`,
    [userId, LIVE_GONE_SECONDS, seat.roomId],
  );
  return rows;
}

// Asks these players in, but for the player asking, those in the room, those the host removed and anyone on either side
// of a block. Someone asked already has the newest asker's name on it.
const ask = (db: Db, seat: Seat, userId: string, people: string, whose: string) =>
  db.query(
    `insert into private.live_invite (room_id, user_id, sent_by)
     select $3, u.user_id, $4 from (${people}) as u
     where u.user_id <> $1 and not ${blockedSql("$1", "u.user_id")} and not ${inRoom("$3", "u.user_id")} and not ${removedFrom("$3", "u.user_id")}
     on conflict (room_id, user_id) do update set sent_by = excluded.sent_by, at = excluded.at`,
    [userId, LIVE_GONE_SECONDS, seat.roomId, seat.playerId, whose],
  );

export async function askFriend(db: Db, seat: Seat, userId: string, friendId: string): Promise<void> {
  await requireOwnSeat(db, seat, userId);
  const { rowCount } = await db.query(`select where ${friendsSql("$1", "$2::uuid")}`, [userId, friendId]);
  if (!rowCount) throw new AppError("not_friends", STATUS.notFound);
  await ask(db, seat, userId, "select $5::uuid as user_id", friendId);
}

export async function askGroup(db: Db, seat: Seat, userId: string, groupId: string): Promise<void> {
  await requireOwnSeat(db, seat, userId);
  const { rowCount } = await db.query("select from private.group_member where group_id = $1 and user_id = $2", [groupId, userId]);
  if (!rowCount) throw new AppError("group_not_found", STATUS.notFound);
  await ask(db, seat, userId, groupCircleSql("$1", "$5"), groupId);
}
