-- M34 34k: Knitted scarf is a special frame, given to every account there is today (docs/milestones/M34-dabloons.md,
-- "Design (34k)"; the human, 2026-12-26: "make knitted sweater a special frame, and give it to every single existing account
-- right now to celebrate christmas").

-- A special frame is given, not bought: its row costs nothing, so it takes nothing off the balance (src/dabloons/shop.ts,
-- balanceSql). Every other frame still costs something.
alter table private.dabloon_purchase drop constraint dabloon_purchase_price_check;
alter table private.dabloon_purchase add constraint dabloon_purchase_price_check
  check (price > 0 or (frame in ('founder', 'knittedscarf') and price = 0));

-- Every account on the day this runs; an account made later has no row. The app never sells or offers this frame
-- (src/dabloons/rotation.ts, SPECIAL_FRAMES), and a row someone bought before today, if there is one, stays as it is.
insert into private.dabloon_purchase (user_id, frame, price)
select p.user_id, 'knittedscarf', 0 from private.profile p
on conflict do nothing;
