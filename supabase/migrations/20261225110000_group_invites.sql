-- M37: a member invites a player to a group, who joins or declines (docs/milestones/M37-group-invites.md, Design).
-- Security change: one table, plor_app's grants on it, one trigger, and one more delete in private.unblock and in
-- private.block_ends_friendship, made on the human's word of 2026-12-25 (the ticket; DECISIONS.md, Log).

-- A row is an invite waiting for an answer: joining, declining and cancelling delete it, as with a friend request. An
-- invite is its inviter's, so two members may each invite one player. It hangs off the inviter's membership: a member who
-- leaves or is removed takes their invites with them, and a deleted group has none.
create table private.group_invite (
  group_id uuid not null,
  inviter uuid not null,
  invitee uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (group_id, inviter, invitee),
  constraint group_invite_inviter_member foreign key (group_id, inviter) references private.group_member (group_id, user_id) on delete cascade,
  constraint group_invite_not_self check (inviter <> invitee)
);

-- The primary key serves "invites I sent" and the membership's cascade; this serves "invites to me".
create index group_invite_invitee on private.group_invite (invitee);

-- DECISIONS.md, Row-level security in `private`: one plor_app policy per granted command; the route decides the rows. No
-- update: an invite never changes.
alter table private.group_invite enable row level security;
revoke all on table private.group_invite from public, anon, authenticated, service_role;
grant select, insert, delete on table private.group_invite to plor_app;
create policy group_invite_plor_app_select on private.group_invite for select to plor_app using (true);
create policy group_invite_plor_app_insert on private.group_invite for insert to plor_app with check (true);
create policy group_invite_plor_app_delete on private.group_invite for delete to plor_app using (true);

-- Joining, by an invite or by the group's link, answers every invite to that group. So does leaving or being removed: an
-- invite sent at the very moment of a join can land just after it, unseen while the player is a member, and must not let
-- someone the creator removed back in. Runs with the caller's rights: plor_app holds the delete.
create function private.group_invites_answered() returns trigger
  language plpgsql security invoker set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    delete from private.group_invite i where i.group_id = new.group_id and i.invitee = new.user_id;
  else
    delete from private.group_invite i where i.group_id = old.group_id and i.invitee = old.user_id;
  end if;
  return null;
end;
$$;
revoke all on function private.group_invites_answered() from public, anon, authenticated, service_role;

create trigger group_invites_answered after insert or delete on private.group_member
  for each row execute function private.group_invites_answered();

-- As in 20261112235831_friend_requests_and_blocks.sql, with the last delete added: a block takes back the blocker's own
-- invites to the blocked player. The blocked player's invites to the blocker stay, hidden by the reads, so they look
-- unanswered.
create or replace function private.block_ends_friendship() returns trigger
  language plpgsql security invoker set search_path = ''
as $$
begin
  delete from private.friendship f
    where f.user_a = least(new.blocker, new.blocked) and f.user_b = greatest(new.blocker, new.blocked);
  delete from private.friend_request r where r.sender = new.blocker and r.receiver = new.blocked;
  delete from private.group_invite i where i.inviter = new.blocker and i.invitee = new.blocked;
  return null;
end;
$$;

-- As there too, with the last delete added: the blocked player's hidden invites go with the block, so one the blocker
-- never saw doesn't appear on the unblock.
create or replace function private.unblock(p_blocker uuid, p_blocked uuid) returns boolean
  language plpgsql security definer set search_path = ''
as $$
begin
  delete from private.block k where k.blocker = p_blocker and k.blocked = p_blocked;
  if not found then
    return false;
  end if;
  delete from private.friend_request r where r.sender = p_blocked and r.receiver = p_blocker;
  delete from private.group_invite i where i.inviter = p_blocked and i.invitee = p_blocker;
  return true;
end;
$$;
