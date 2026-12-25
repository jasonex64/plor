-- M33 33c: the Favorites match in a live room (docs/milestones/M33-33c-match.md). Security change, approved by the human on
-- 2026-12-25 ("Yes, build the match", and "Yes, all five" for the host's settings; DECISIONS.md, Log): three tables, what
-- plor_app may do with each, one more kind of attempt, and the room's settings.

-- One row a match. state holds everything, ranks and hands included, and seed is what they were drawn from: neither is
-- ever sent to a page (src/live/favorites/view.ts). deadline is when the server closes the step; null at the end. A match
-- stays the room's until the host starts another or goes back to the lobby.
create table private.live_match (
  id bigint generated always as identity primary key,
  room_id bigint not null references private.live_room (id) on delete cascade,
  seed text not null check (seed ~ '^[0-9a-f]{64}$'),
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  deadline timestamptz,
  started_at timestamptz not null default statement_timestamp(),
  ended_at timestamptz
);
create unique index live_match_current on private.live_match (room_id) where ended_at is null;
create index live_match_room on private.live_match (room_id);

-- Every move in order, so a match can be played again from its seed: its start, each player's, and each closing of a step,
-- which is the server's (player_id null).
create table private.live_move (
  id bigint generated always as identity primary key,
  match_id bigint not null references private.live_match (id) on delete cascade,
  player_id bigint references private.live_player (id) on delete cascade,
  move jsonb not null check (jsonb_typeof(move) = 'object'),
  at timestamptz not null default statement_timestamp()
);
create index live_move_match on private.live_move (match_id, id);
create index live_move_player on private.live_move (player_id) where player_id is not null;

-- The categories a match offers beside the players' own.
create table private.live_category (
  id bigint generated always as identity primary key,
  text text not null check (char_length(text) between 1 and 24 and text = btrim(text))
);
create unique index live_category_text on private.live_category (lower(text));

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the route decides the rows.
alter table private.live_match enable row level security;
revoke all on table private.live_match from public, anon, authenticated, service_role;
grant select, insert, update (state, deadline, ended_at) on table private.live_match to plor_app;
create policy live_match_plor_app_select on private.live_match for select to plor_app using (true);
create policy live_match_plor_app_insert on private.live_match for insert to plor_app with check (true);
create policy live_match_plor_app_update on private.live_match for update to plor_app using (true) with check (true);

alter table private.live_move enable row level security;
revoke all on table private.live_move from public, anon, authenticated, service_role;
grant insert on table private.live_move to plor_app;
create policy live_move_plor_app_insert on private.live_move for insert to plor_app with check (true);

alter table private.live_category enable row level security;
revoke all on table private.live_category from public, anon, authenticated, service_role;
grant select on table private.live_category to plor_app;
create policy live_category_plor_app_select on private.live_category for select to plor_app using (true);

-- What the host has chosen for the room's next match (src/live/favorites/state.ts, SETTINGS), or null for the defaults.
alter table private.live_room add column settings jsonb check (jsonb_typeof(settings) = 'object');
grant update (settings) on table private.live_room to plor_app;

-- A seat's moves (src/config/tunables.ts, AUTH_LIMITS).
alter table private.auth_attempt drop constraint auth_attempt_kind;
alter table private.auth_attempt add constraint auth_attempt_kind
  check (kind in ('send_ip', 'send_email', 'check_ip', 'check_email', 'lookup', 'live_make', 'live_try', 'live_write', 'live_move'));

-- Written by Claude; the human struck 43 and asked for open-ended ones in their place, some of them the human's own.
insert into private.live_category (text) values
  ('Pizza toppings'), ('Ice cream flavors'), ('Breakfast foods'), ('Sandwiches'), ('Candy'), ('Chip flavors'),
  ('Fruits'), ('Vegetables'), ('Fast food spots'), ('Desserts'), ('Soups'), ('Cheeses'), ('Ways to eat potatoes'),
  ('Ways to eat eggs'), ('Condiments'), ('Cereals'), ('Hot drinks'), ('Cold drinks'), ('Holiday foods'), ('Smells'),
  ('Pets to own'), ('Zoo animals'), ('Sea creatures'), ('Dog breeds'), ('Bugs'), ('Birds'), ('Farm animals'),
  ('Dinosaurs'), ('Mythical creatures'), ('Video games'), ('Board games'), ('Recess games'), ('Sports to play'),
  ('Sports to watch'), ('Movies'), ('Animated movies'), ('Superheroes'), ('Villains'), ('TV shows'),
  ('Childhood cartoons'), ('Karaoke songs'), ('Music genres'), ('Bands'), ('Singers'), ('Instruments'),
  ('Vacation spots'), ('Countries to visit'), ('Cities'), ('Places to nap'), ('Date ideas'), ('Rainy day plans'),
  ('Weekend plans'), ('Beach activities'), ('Things to do at 2am'), ('Ways to travel'), ('Months of the year'),
  ('Holidays'), ('Colors'), ('Flowers'), ('Trees'), ('Hobbies'), ('Chores'), ('Dream jobs'), ('Worst jobs'),
  ('Superpowers'), ('Languages to learn'), ('Things to collect'), ('Halloween costumes'), ('Birthday gifts'),
  ('Shoes'), ('Emojis'), ('Phone apps'), ('Excuses to be late'), ('Things in a backpack'), ('Bad habits'),
  ('Pet peeves'), ('Fears'), ('Chinese food'), ('Korean food'), ('Mexican food'), ('Italian food'), ('Japanese food'),
  ('Indian food'), ('Thai food'), ('Pasta dishes'), ('Noodle dishes'), ('Rice dishes'), ('Comfort foods'),
  ('Street foods'), ('Snack brands'), ('Food pairings'), ('Foods that start with C'), ('Foods that start with P'),
  ('Last meals'), ('Pokemon'), ('Mascots'), ('Pop culture icons'), ('Fictional crushes'), ('Celebrity crushes'),
  ('Cartoon characters'), ('Video game characters'), ('Disney characters'), ('Anime'), ('Famous duos'), ('Sidekicks'),
  ('Fictional pets'), ('Fictional places'), ('Ways to annoy someone'), ('Comedians'), ('Actors'), ('Athletes'), ('YouTubers'),
  ('Memes'), ('Slang words'), ('Clothing brands'), ('Conspiracy theories'), ('Dream cars'),
  ('Things to be famous for'), ('Guilty pleasures'), ('Ways to spend a million');
