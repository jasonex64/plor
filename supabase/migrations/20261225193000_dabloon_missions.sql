-- M34 34f: weekly missions (docs/milestones/M34-34f-missions.md). A mission done pays into private.dabloon_ledger as every
-- other payment does, so two of its checks let one more kind of reason in. No table, no grant and no row changes.

-- 'mission_' and the mission's name: which missions there are is the app's (src/dabloons/missions.ts), so a new one needs no
-- migration. One a week pays once: it is dated the week's Monday, as the boards' weekly pay is, and the table's unique key
-- does the rest.
alter table private.dabloon_ledger
  drop constraint dabloon_ledger_reason_check,
  drop constraint dabloon_ledger_check,
  add constraint dabloon_ledger_reason_check check (reason in ('daily', 'all_games', 'weekly_friends', 'weekly_group') or reason ~ '^mission_[a-z]{1,20}$'),
  add constraint dabloon_ledger_monday_check check (reason in ('daily', 'all_games') or extract(isodow from day) = 1);
