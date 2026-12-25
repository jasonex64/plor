-- M33 33b: rooms for the live game (docs/milestones/M33-33b-rooms.md). Security change, approved by the human on 2026-12-24
-- ("Yes, build the rooms"; DECISIONS.md, Log): three tables, what plor_app may do with each, two functions, and one
-- Realtime rule that lets a signed-out browser listen to a room it knows the topic of.

-- The code is four letters of twenty, no vowels or Y, so it spells no word. topic is where the room's pages listen: "room:"
-- and 160 random bits, told only to people in the room.
create table private.live_room (
  id bigint generated always as identity primary key,
  code text not null unique check (code ~ '^[BCDFGHJKLMNPQRSTVWXZ]{4}$'),
  topic text not null unique check (topic ~ '^room:[A-Za-z0-9_-]{27}$'),
  created_at timestamptz not null default statement_timestamp()
);

-- One row per seat token and room, for a player and a watcher alike; only the token's hash is kept. colour is null for a
-- watcher. gone: they left, and may come back, or the host removed them, and they may not. user_id only shows a signed-in
-- player's username, so an account's deletion leaves the seat a guest's.
create table private.live_player (
  id bigint generated always as identity primary key,
  room_id bigint not null references private.live_room (id) on delete cascade,
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (name ~ '^[A-Za-z0-9]{1,12}$'),
  colour smallint check (colour between 0 and 7),
  drawing jsonb check (jsonb_typeof(drawing) = 'array' and octet_length(drawing::text) <= 40000),
  art integer not null default 0,
  gone text check (gone in ('left', 'removed')),
  joined_at timestamptz not null default statement_timestamp(),
  seen_at timestamptz not null default statement_timestamp(),
  unique (room_id, token_hash)
);

-- Two players in a room never hold one colour, which with eight colours is also the limit of eight players.
create unique index live_player_colour on private.live_player (room_id, colour) where gone is null and colour is not null;
create index live_player_user on private.live_player (user_id) where user_id is not null;

alter table private.live_room add column host_id bigint references private.live_player (id) on delete set null;
create index live_room_host on private.live_room (host_id);

create table private.live_chat (
  id bigint generated always as identity primary key,
  room_id bigint not null references private.live_room (id) on delete cascade,
  player_id bigint not null references private.live_player (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 200),
  at timestamptz not null default statement_timestamp()
);
create index live_chat_room on private.live_chat (room_id, id);
create index live_chat_player on private.live_chat (player_id);

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the route decides the rows.
alter table private.live_room enable row level security;
revoke all on table private.live_room from public, anon, authenticated, service_role;
grant select, insert, update (host_id) on table private.live_room to plor_app;
create policy live_room_plor_app_select on private.live_room for select to plor_app using (true);
create policy live_room_plor_app_insert on private.live_room for insert to plor_app with check (true);
create policy live_room_plor_app_update on private.live_room for update to plor_app using (true) with check (true);

alter table private.live_player enable row level security;
revoke all on table private.live_player from public, anon, authenticated, service_role;
grant select, insert, update (user_id, name, colour, drawing, art, gone, joined_at, seen_at) on table private.live_player to plor_app;
create policy live_player_plor_app_select on private.live_player for select to plor_app using (true);
create policy live_player_plor_app_insert on private.live_player for insert to plor_app with check (true);
create policy live_player_plor_app_update on private.live_player for update to plor_app using (true) with check (true);

alter table private.live_chat enable row level security;
revoke all on table private.live_chat from public, anon, authenticated, service_role;
grant select, insert on table private.live_chat to plor_app;
create policy live_chat_plor_app_select on private.live_chat for select to plor_app using (true);
create policy live_chat_plor_app_insert on private.live_chat for insert to plor_app with check (true);

-- Tells a room's pages that something changed, and nothing else: each then asks our server what it may see. Realtime
-- delivers it only once the transaction commits (docs/milestones/M07-friends-and-live-board.md, 7c). Runs with its owner's
-- rights, as plor_app has none on realtime, and takes the room, so it can send to no other topic.
create function private.nudge_live_room(p_room bigint) returns void
  language sql security definer set search_path = ''
as $$
  select realtime.send(jsonb_build_object('v', 1), 'changed', r.topic, true) from private.live_room r where r.id = p_room;
$$;
revoke all on function private.nudge_live_room(bigint) from public, anon, authenticated, service_role;
grant execute on function private.nudge_live_room(bigint) to plor_app;

-- Deletes the rooms nobody has been in for a day, with their names, drawings and chat. Run when a room is made, as there is
-- no scheduler. plor_app can delete no room any other way.
create function private.purge_live_rooms() returns void
  language sql security definer set search_path = ''
as $$
  delete from private.live_room r
  where r.created_at < statement_timestamp() - interval '1 day'
    and not exists (select from private.live_player p where p.room_id = r.id and p.seen_at >= statement_timestamp() - interval '1 day');
$$;
revoke all on function private.purge_live_rooms() from public, anon, authenticated, service_role;
grant execute on function private.purge_live_rooms() to plor_app;

-- Rooms made and codes tried, per player IP, and what one seat writes (src/config/tunables.ts, AUTH_LIMITS).
alter table private.auth_attempt drop constraint auth_attempt_kind;
alter table private.auth_attempt add constraint auth_attempt_kind
  check (kind in ('send_ip', 'send_email', 'check_ip', 'check_email', 'lookup', 'live_make', 'live_try', 'live_write'));

-- A signed-out browser may listen on a room's topic. There is no INSERT policy, so it can't send, and no other topic
-- matches, so a friends board stays its owner's alone (board_own_topic_select).
create policy live_room_topic_select on realtime.messages for select to anon
  using ((select realtime.topic()) ~ '^room:[A-Za-z0-9_-]{27}$' and realtime.messages.extension = 'broadcast');
