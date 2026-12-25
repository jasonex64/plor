-- M34 34i: the founder's dabloons (docs/milestones/M34-dabloons.md, "Design (34i"; the human, 2026-12-25: "Also give me
-- 9999999 doubloons because I'm the creator of the app."). A payment like any other, so the balance stays the ledger's
-- sum: two of the ledger's checks let one more reason in, 'founder', on any day. No table, grant or policy changes, and
-- nothing is removed. The app pays no 'founder' row (src/dabloons/dabloons.ts): this file's is the only one.
alter table private.dabloon_ledger
  drop constraint dabloon_ledger_reason_check,
  drop constraint dabloon_ledger_monday_check,
  add constraint dabloon_ledger_reason_check
    check (reason in ('daily', 'all_games', 'weekly_friends', 'weekly_group', 'founder') or reason ~ '^mission_[a-z]{1,20}$'),
  add constraint dabloon_ledger_monday_check check (reason in ('daily', 'all_games', 'founder') or extract(isodow from day) = 1);

-- The one row, for the account 34h gave the frame to; on a database without it, none. It is marked as shown already:
-- the pop-up draws a day's, a week's or a mission's pay, and this is none of them.
with paid as (
  insert into private.dabloon_ledger (user_id, reason, day, amount)
  select p.user_id, 'founder', private.today(), 9999999 from private.profile p where p.username = 'jasonex64'
  on conflict do nothing
  returning user_id, id
)
insert into private.dabloon_seen (user_id, payment_id)
select user_id, id from paid
on conflict (user_id) do update set payment_id = greatest(private.dabloon_seen.payment_id, excluded.payment_id);
