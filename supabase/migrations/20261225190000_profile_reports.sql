-- M39: a player reports another's profile, and an admin keeps it or clears what the player wrote on it
-- (docs/milestones/M39-report-a-profile.md). Security change: two tables, plor_app's grants on them and one guarded function
-- (DECISIONS.md, Log).

-- A row is a report waiting for an admin: a decision deletes it, unlike a comment's report, because a profile can change
-- after it is kept and be reported again by the same player. One waiting report per reporter and profile.
create table private.profile_report (
  reported_id uuid not null references auth.users (id) on delete cascade,
  reporter_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reported_id, reporter_id),
  constraint profile_report_not_self check (reported_id <> reporter_id)
);

-- The account cascade looks reports up by reporter.
create index profile_report_reporter on private.profile_report (reporter_id);

-- What an admin decided about a reported profile, the name and bio it had, and when. It goes with the admin's or the
-- player's account, as a comment's records do.
create table private.profile_decision (
  id bigint generated always as identity primary key,
  admin_id uuid not null references auth.users (id) on delete cascade,
  player_id uuid not null references auth.users (id) on delete cascade,
  cleared boolean not null,
  display_name text,
  bio text,
  decided_at timestamptz not null default now()
);

-- The account cascades look records up by admin and by player.
create index profile_decision_admin on private.profile_decision (admin_id);
create index profile_decision_player on private.profile_decision (player_id);

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the routes decide the rows. Reports
-- are deleted and decisions written only by the function below, so app code can't skip or forge a record.
alter table private.profile_report enable row level security;
alter table private.profile_decision enable row level security;
revoke all on table private.profile_report, private.profile_decision from public, anon, authenticated, service_role;
grant select, insert on table private.profile_report to plor_app;
grant select on table private.profile_decision to plor_app;
create policy profile_report_plor_app_select on private.profile_report for select to plor_app using (true);
create policy profile_report_plor_app_insert on private.profile_report for insert to plor_app with check (true);
create policy profile_decision_plor_app_select on private.profile_decision for select to plor_app using (true);

-- p_admin, an admin, decides a reported profile: its reports are answered, its display name and bio cleared when p_clear, and
-- the decision recorded with what they said. Returns false when nothing happened: the profile has no report, or p_admin isn't
-- an admin (the route refuses a non-admin before it calls this).
create function private.decide_reported_profile(p_admin uuid, p_player uuid, p_clear boolean) returns boolean
  language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (select from private.admin a where a.user_id = p_admin) then
    return false;
  end if;
  -- Locked first, as the reporting route does (src/friends/requests.ts, withPair), so the two can't deadlock and the text
  -- recorded is the text cleared.
  perform from private.profile p where p.user_id = p_player for no key update;
  delete from private.profile_report r where r.reported_id = p_player;
  if not found then
    return false;
  end if;
  insert into private.profile_decision (admin_id, player_id, cleared, display_name, bio)
  select p_admin, p.user_id, p_clear, p.display_name, p.bio from private.profile p where p.user_id = p_player;
  if p_clear then
    update private.profile set display_name = null, bio = null where user_id = p_player;
  end if;
  return true;
end;
$$;

revoke all on function private.decide_reported_profile(uuid, uuid, boolean) from public, anon, authenticated, service_role;
grant execute on function private.decide_reported_profile(uuid, uuid, boolean) to plor_app;
