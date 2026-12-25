-- M34 34d: the shop of frames (docs/milestones/M34-dabloons.md, "Design (34d)"). Security change, approved by the human on
-- 2026-12-24 ("Yes, build it"; DECISIONS.md, Log): one table, one column, and what plor_app may do with each.

-- One row per frame bought, never changed or removed: a balance is private.dabloon_ledger's sum less this one's. price is what
-- was paid, so a later price change leaves it alone. Which frames there are, and their prices, is the app's (src/dabloons/frames.ts).
create table private.dabloon_purchase (
  user_id uuid not null references auth.users (id) on delete cascade,
  frame text not null check (frame ~ '^[a-z]{1,20}$'),
  price integer not null check (price > 0),
  created_at timestamptz not null default now(),
  primary key (user_id, frame)
);

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the route decides the rows.
alter table private.dabloon_purchase enable row level security;
revoke all on table private.dabloon_purchase from public, anon, authenticated, service_role;
grant select, insert on table private.dabloon_purchase to plor_app;
create policy dabloon_purchase_plor_app_select on private.dabloon_purchase for select to plor_app using (true);
create policy dabloon_purchase_plor_app_insert on private.dabloon_purchase for insert to plor_app with check (true);

-- The frame a player wears, or none. It is one of their own purchases, whatever the app asks for.
alter table private.profile add column frame text;
alter table private.profile add constraint profile_frame_bought foreign key (user_id, frame) references private.dabloon_purchase (user_id, frame);
grant update (frame) on table private.profile to plor_app;
