-- M34 34h: the founder's frame (docs/milestones/M34-dabloons.md, "Design (34h)"; the human, 2026-12-25: "give me a founder
-- only frame (it can be listed in the shop as unavailable to buy)", "yeah just my account u can build it").

-- The founder's frame is given, not bought: its row costs nothing, so it takes nothing off the balance (src/dabloons/shop.ts,
-- balanceSql). Every other frame still costs something.
alter table private.dabloon_purchase drop constraint dabloon_purchase_price_check;
alter table private.dabloon_purchase add constraint dabloon_purchase_price_check check (price > 0 or (frame = 'founder' and price = 0));

-- The founder's account, by the name it has on the day this runs; on a database without it, no row. The app never sells or
-- offers this frame (src/dabloons/rotation.ts), so this is the only row there is for it.
insert into private.dabloon_purchase (user_id, frame, price)
select p.user_id, 'founder', 0 from private.profile p where p.username = 'jasonex64'
on conflict do nothing;
