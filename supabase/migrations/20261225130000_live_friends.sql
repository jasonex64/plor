-- M33 33f: live games with friends and groups (docs/milestones/M33-33f-friends-in-live.md). Security change, made on the
-- human's go-ahead of 2026-12-25 ("You can do whatever you want, including merging"; DECISIONS.md, Log): two tables, and
-- what plor_app may do with each.

-- Someone asked into a room by a player in it: one row a room and player asked, whoever asked last. It counts only while
-- that player is in the room, which the reader decides (src/live/friends.ts); the row goes with the room.
create table private.live_invite (
  room_id bigint not null references private.live_room (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  sent_by bigint not null references private.live_player (id) on delete cascade,
  at timestamptz not null default statement_timestamp(),
  primary key (room_id, user_id)
);
create index live_invite_user on private.live_invite (user_id);
create index live_invite_sent_by on private.live_invite (sent_by);

-- How a match ended for an account in it, for the profile's numbers. match_id refers to nothing: a match goes with its
-- room a day after everyone has left, and this stays until the account goes. One account in two seats has one row.
create table private.live_result (
  match_id bigint not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  game text not null check (game <> ''),
  place smallint not null check (place >= 1),
  players smallint not null check (players >= place),
  at timestamptz not null default statement_timestamp(),
  primary key (user_id, match_id)
);

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the route decides the rows.
alter table private.live_invite enable row level security;
revoke all on table private.live_invite from public, anon, authenticated, service_role;
grant select, insert, update (sent_by, at), delete on table private.live_invite to plor_app;
create policy live_invite_plor_app_select on private.live_invite for select to plor_app using (true);
create policy live_invite_plor_app_insert on private.live_invite for insert to plor_app with check (true);
create policy live_invite_plor_app_update on private.live_invite for update to plor_app using (true) with check (true);
create policy live_invite_plor_app_delete on private.live_invite for delete to plor_app using (true);

alter table private.live_result enable row level security;
revoke all on table private.live_result from public, anon, authenticated, service_role;
grant select, insert on table private.live_result to plor_app;
create policy live_result_plor_app_select on private.live_result for select to plor_app using (true);
create policy live_result_plor_app_insert on private.live_result for insert to plor_app with check (true);
