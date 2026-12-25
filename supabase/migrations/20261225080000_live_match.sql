-- M33 33c: the Favorites match in a live room (docs/milestones/M33-33c-match.md). Security change, approved by the human on
-- 2026-12-25 ("Yes, build the match"; DECISIONS.md, Log): three tables, what plor_app may do with each, and one more kind
-- of attempt.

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

-- A seat's moves (src/config/tunables.ts, AUTH_LIMITS).
alter table private.auth_attempt drop constraint auth_attempt_kind;
alter table private.auth_attempt add constraint auth_attempt_kind
  check (kind in ('send_ip', 'send_email', 'check_ip', 'check_email', 'lookup', 'live_make', 'live_try', 'live_write', 'live_move'));

-- Written by Claude, struck from by the human.
insert into private.live_category (text) values
  ('Pizza toppings'), ('Ice cream flavors'), ('Movie snacks'), ('Breakfast foods'), ('Sandwiches'), ('Candy'),
  ('Chip flavors'), ('Fruits'), ('Vegetables'), ('Sodas'), ('Fast food spots'), ('Late night snacks'), ('Desserts'),
  ('Cookies'), ('Pasta shapes'), ('Soups'), ('Cheeses'), ('Ways to eat potatoes'), ('Ways to eat eggs'),
  ('Condiments'), ('Cereals'), ('Salad toppings'), ('Burger toppings'), ('Taco fillings'), ('Hot drinks'),
  ('Cold drinks'), ('Holiday foods'), ('Things on toast'), ('Smells'), ('Sounds'), ('Pets to own'), ('Zoo animals'),
  ('Sea creatures'), ('Dog breeds'), ('Bugs'), ('Birds'), ('Farm animals'), ('Dinosaurs'), ('Mythical creatures'),
  ('Baby animals'), ('Video games'), ('Board games'), ('Card games'), ('Party games'), ('Recess games'),
  ('Arcade games'), ('Sports to play'), ('Sports to watch'), ('Olympic events'), ('Gym exercises'), ('Movies'),
  ('Animated movies'), ('Scary movies'), ('Superheroes'), ('Villains'), ('TV shows'), ('Childhood cartoons'),
  ('Karaoke songs'), ('Music genres'), ('Bands'), ('Singers'), ('Instruments'), ('Decades of music'),
  ('Songs to dance to'), ('Vacation spots'), ('Countries to visit'), ('Cities'), ('Places to nap'), ('Date ideas'),
  ('Rainy day plans'), ('Weekend plans'), ('Theme park rides'), ('Beach activities'), ('Road trip snacks'),
  ('Things to do at 2am'), ('Ways to travel'), ('Rooms in a house'), ('Stores to browse'), ('Places to read'),
  ('Months of the year'), ('Days of the week'), ('Holidays'), ('Times of day'), ('Colors'), ('Flowers'), ('Trees'),
  ('Planets'), ('Natural wonders'), ('School subjects'), ('School lunches'), ('School supplies'), ('Hobbies'),
  ('Chores'), ('Dream jobs'), ('Worst jobs'), ('Superpowers'), ('Languages to learn'), ('Things to collect'),
  ('Halloween costumes'), ('Birthday gifts'), ('Shoes'), ('Hats'), ('Hairstyles'), ('Emojis'), ('Phone apps'),
  ('Excuses to be late'), ('Ways to say hi'), ('Compliments to get'), ('Things in a backpack'), ('Toys'),
  ('Crayon colors'), ('Pet names'), ('Baby names'), ('Bad habits'), ('Pet peeves'), ('Fears'), ('Lucky numbers'),
  ('Letters of the alphabet'), ('Shapes'), ('Kinds of weather');
