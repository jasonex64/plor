-- M34 34b: dabloons (docs/milestones/M34-dabloons.md). Security change, approved by the human with the ticket on 2026-12-24
-- ("Yeah, that's totally fine."; DECISIONS.md, Log): two tables, and what plor_app may do with each.

-- One row per payment, never changed or removed: a player's balance is the sum. The unique key is what pays once, however
-- often and from however many tabs it is asked for. A week's payment, one for a friends board and one for a group's (34c),
-- is dated the week's Monday.
create table private.dabloon_ledger (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  reason text not null check (reason in ('daily', 'all_games', 'weekly_friends', 'weekly_group')),
  day date not null,
  amount integer not null check (amount > 0),
  created_at timestamptz not null default now(),
  unique (user_id, reason, day),
  check (reason not in ('weekly_friends', 'weekly_group') or extract(isodow from day) = 1)
);

-- The last payment each player's pop-up has shown, so one whose reply was lost is shown the next time.
create table private.dabloon_seen (
  user_id uuid primary key references auth.users (id) on delete cascade,
  payment_id bigint not null
);

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the route decides the rows.
alter table private.dabloon_ledger enable row level security;
revoke all on table private.dabloon_ledger from public, anon, authenticated, service_role;
grant select, insert on table private.dabloon_ledger to plor_app;
create policy dabloon_ledger_plor_app_select on private.dabloon_ledger for select to plor_app using (true);
create policy dabloon_ledger_plor_app_insert on private.dabloon_ledger for insert to plor_app with check (true);

alter table private.dabloon_seen enable row level security;
revoke all on table private.dabloon_seen from public, anon, authenticated, service_role;
grant select, insert, update on table private.dabloon_seen to plor_app;
create policy dabloon_seen_plor_app_select on private.dabloon_seen for select to plor_app using (true);
create policy dabloon_seen_plor_app_insert on private.dabloon_seen for insert to plor_app with check (true);
create policy dabloon_seen_plor_app_update on private.dabloon_seen for update to plor_app using (true) with check (true);
