# M34 — Dabloons

**Status:** approved by the human, 2026-12-24, its amounts and security change included, with the paw coin. 34a is done; 34b, earning, is merged and live (PR #363). 34c, the weekly pay, is merged and live (PR #364). 34d, the shop, is merged and live (PR #365). 34e, 125 frames, the daily shop of 5 and the collection, is built overnight on the human's word (2026-12-25: "I give you permission to just do whatever's recommended and I'll review it later"; "You can do whatever you want, including merging."); it needs no database change. 34e's review fixes (Mermaid lagoon redrawn, 24 edge strips that ended mid-shape) are merged (PR #381, the human, 2026-12-25: "yes that's fine"). 34g, the human's review of the live shop (no frame moves its row's words, a preview, a catalog, rarity symbols, odds, a Shop tab, its own page heading), is built and merges on the human's word (2026-12-25: "merge"); it needs no database change. 34h, the founder's frame (listed in the shop, not for sale, the human's account alone), is built with one migration and is merged and live (PR #390, 2026-12-25: "sure merge is good"). 34i (frames round comments and in the week's standings under the graph; a Founder tier under Plor's seal, counted as frame 126; 9,999,999 dabloons for the founder's account) is built, with one migration, and waits on the human's word to merge. 34j (frame art pulled inside 12px at a row's sides, measured) is on the same PR; the human, 2026-12-25, of its before and after: "looks good", then "merge when rdy". 34k (the Founder tier renamed Special under Plor's logo; Knitted scarf made special and given to every account there is, one migration) is merged and live (PR #411; the human's card tap, 2026-12-26: "Merge PR 411"). 34l (a how-to-get note on each special frame, a line of flavor text on every frame, the name, rarity and price over a frame's picture, the collection's frames tried on as the shop's are, and a frame bought no longer worn until Wear is pressed; no migration) is merged and live (PR #413; the human, 2026-12-26: "merge"). 34m (fifteen legendaries drawn again with more to them, every one but Aurora, the same frames to their owners; no migration) is merged (PR #421; the human, 2026-12-26: "otherwise dploy/merge"). 34n (fifty more frames, their names and flavor text by GPT and drawn by Claude; no migration) is built on PR #427; the human, 2026-12-26, of the fifty on a page of pictures: "looks fine", merged (2026-12-26). 34o (the founder's frame drawn fuller; no migration) is built, in its own PR; the human, 2026-12-26, of its before and after: "ok looks good".

## Goal
Players earn dabloons by playing, see them arrive, and can spend them on frames for their profile.

## Who uses it / what breaks without it
- Used by: every signed-in player, each day they finish a game and each Monday.
- Breaks without it: nothing stops working. Plor has no reward that carries from one day to the next but the streak, and no reason to finish the third game or to place 4th rather than 9th.

## The human's words (2026-12-24)
"Okay, it's time to introduce the currency we can call it I don't know, we can call it doubloons for now. Spelled dabloons. You should get it for logging in every single day and playing at least one game. Should scale, like you get more and more, and then up to a certain point, and then you get the same amount. Yeah. You should get doubloons weekly on leaderboards between your friends and groups, although like we need to limit it so that you can't just have infinity groups and just farm infinity. You can get a small number for just playing all 3 games. And maybe when we implement the live feature, you get a few by playing them as well. Like maybe like some benefit for completing it all. We need like a little icon to represent how many you have. And then whenever you get them, there should be like some sort of pop-up or something that tells you got them. It shouldn't just be like passively deposited into your account."

Earlier, in ROADMAP's Later (2026-10-19 and 10-20): earn-only, never bought with real money or traded; profile and comment frames.

## Answers (2026-12-24: "Let's go 1B to A 3 A 4 B.", read as 1b, 2a, 3a, 4b)
1. **What they buy first:** b, "A small shop of profile frames at set prices".
2. **After a missed day:** a, the daily amount goes "Back to the start".
3. **How they arrive:** a, "Pop-up shows by itself and the coins fly into your counter", the weekly ones too.
4. **Who the weekly boards pay:** b, "Everyone who played, with more for placing higher".

The human was shown the draft amounts and said nothing about them, so they were asked for again with the approval.

5. **Approval** (2026-12-24, to "say approve M34 with the paw", which "also OKs" the amounts and the two tables): "Yeah, that's totally fine. We can do the pause for now.", then "paw*".

6. **The shop** (2026-12-24: "All recommendations.", to four questions): a common frame costs 250, a rare 750, a legendary 2,000; a frame shows "Around your row on every leaderboard, and on your profile", not on comments; the shop holds "Every frame, all the time"; none is earned rather than bought, "Not yet".

## The rules
- **Daily.** The first game you finish in a day pays that day's amount. The amount follows the streak already shown beside it: day 1 pays 10, each day after 5 more, 40 from day 7 on. When the streak starts over, so does the amount.
- **All three.** Finishing every one of Plor's daily games on the same day pays 10 more. A day on which one of them has no puzzle pays no such bonus.
- **Weekly.** Once a week closes (Monday, midnight Pacific), a player is paid for their best place on any friends board, one game's week, and for their best place on any group board: at most two payments a week, however many groups they are in. 1st pays 100, 2nd 60, 3rd 40, any other place 10. Equal points share the better place.
- **What a board needs to pay.** At least 3 players who scored that week. Someone who became a friend after the week ended isn't counted; a group already counts a member only from the day they joined.
- **Guests** earn nothing. Everyone starts at 0; days before the launch day pay nothing.
- **The counter** is a coin and the total beside the streak, and shows nowhere else.
- **The pop-up** shows the coin, the amount and why, with almost no words. It leaves by itself or at a tap, and then the coins fly to the counter, which counts up. Under reduced motion nothing flies and the number changes at once.

Claude's calls, for the human to change:
- A game counts as played when it is finished; the streak itself still counts a started one. A run finished after midnight counts for the day it belongs to.
- A streak a player already has at launch counts, so a long one starts at 40.
- The launch week pays on its boards' whole week, so its first Monday, 2026-12-28, pays. A week that ended before the launch day pays nothing.
- The overall board pays nothing: a board that pays is one game's week.
- A place past 3rd is shown as "Played", not as a number.
- A week's pay waits until the next week closes; a player who doesn't open Plor in that time misses it.

## Sub-tickets
- **34a, the mock:** the coin, the counter and the pop-up (made; `docs/research/mocks/34a/`).
- **34b, earning:** the two tables, the daily amount, the bonus for all three, the counter and the pop-up.
- **34c, the weekly pay.**
- **34d, the shop of frames:** the human, 2026-12-24: "think of frames as like whenever on leaderboard or whatever. Like right now, there's no outline that separates between like your little place in the leaderboard ranking", "You can think of some of them as like common, some of them as like legendary." So a frame goes round a player's place on a board. Its design is below.
- **34e, the 100 frames, the daily shop and the collection:** the human judged 100 frames drawn flat (2026-12-25: "Other than that, I think we're good. We can implement it."), then, going to bed: "not all 100 are going to be available at once to buy. There's going to be a rotating shop every day. Rotating shop should have 5 frames, and it should be pretty much like random, but with odds. [...] And then just a way to equip the frames needs to be built on the site. Should be in the profile area, or like, yeah, where you have like a collection." Its own section is below.
- **34g, the human's review of the live shop** (2026-12-25). Its own section is below.
- **34h, the founder's frame** (2026-12-25). Its own section is below.
- **34i, frames on comments and on the week's board** (2026-12-25). Its own section is below.
- **34j, frame art kept inside 12px at a row's sides** (2026-12-25, on 34i's PR 394, because the session's commit hook wants nothing left uncommitted). The human, 2026-12-25: "I don't want it ever extending the border of the like shop screen and bleeding into the other one. So like make sure you take an audit on all the frames that could bleed outside it and just make sure it doesn't bleed outside it". Who uses this: every player who sees a framed row or the shop. What breaks without it: 56 of the 126 frames painted more than 12px past a side (Ocean wave 56px), over the shop card's edge. 12 is the shop list's side padding (`src/app/shop.module.css`, `.goods`). `kit.py`'s `tuck()` moves side pieces in and seats tall ones on a corner; `measure.mjs` now fails a frame over 12px at a side as well as 20px above or below. Evidence: `node measure.mjs F1 F2 F3 F4 F5 F6 F7 F12` exits 1 with "56" on the old drawings and 0 on the new; `npx vitest run src/app/frame-art.test.ts src/app/colors.test.ts`, 2,901 passed. Removes: nothing, the height-only measurement became the two-way one. Review, 2026-12-25, the `reviewer` agent: blocking, all fixed, were the Status line, ROADMAP row and DESIGN.md not naming 34j, `tuck()`'s numbers without a source, and decision 16 not marked superseded. The human, of the before and after: "looks good".
- **34k, a Special tier and the Christmas gift** (2026-12-26). The human: "rename "founder" tier to just "special" tier (special will just be like all the unusual frames) and it will have the plor logo as the symbol for rarity. then make knitted sweater a special frame, and give it to every single existing account right now to celebrate christmas". Who uses this: every account, which gets a frame to wear; the shop's catalog for all. What breaks without it: nothing breaks; the gift is not given. Read as: the frame meant is Knitted scarf (`knittedscarf`, there is no sweater); special means never sold or offered, so Knitted scarf leaves the daily shop (the coordinator's reading, not the human's words); the founder's frame stays the founder's alone; an account made after the migration runs does not get the scarf ("existing"). Built: `SPECIAL_FRAMES` in `src/dabloons/frames.ts` replaces `FOUNDER_FRAME`; `SpecialChip` in `shop.tsx` draws Plor's logo (`logo.tsx`, `Icon`) in place of the red seal; the catalog's Special fold lists both; `supabase/migrations/20261226010600_special_knitted_scarf.sql` lets `knittedscarf` cost 0 and writes one row per account. On the live database when written: 20 accounts, none owning or wearing Knitted scarf (read through the connector). Removes: `FOUNDER_FRAME`, `FounderChip` and its copy of the logo's drawing, the seal's red (`SEAL`). Evidence: `npm test` 3,986 passed, `tsc` and lint clean, in a cloud container; then on a local stack `npm run test:sql` PASS (1,071) and the shop's db tests 9 passed; the browser tests are CI's on PR 411. Review, 2026-12-26, the `reviewer` agent: blocking, all fixed, were DESIGN.md and this ticket still describing a Founder tier, no criterion or Source diff row for 34k, and the gift's insert never run (now run, criteria below). An account whose user has no profile yet gets no scarf.
- **34l, the shop's cards, flavor text and no wearing on buying** (2026-12-26). The human: "there should be a little detail/description box for each of the special frames for how u cna get it, so for founder it should obviously be for me and then the knitted sweater it can be like "christmas 2026". then we need to tidy up this text since it no longer is accurate. and then in the shop title of the frame and rarity and cost should go above the image, and then when clicking it to expand it and see how it looks each frame should have a small piece of flavor text moving forward (including the special ones too) and collection u should also be able to click frames and see the same visual display as the shop visual. and then lastly u should not auto wear frames u buy it should have a button that allows u to wear it but shoulnd't be default." Who uses this: every player in the shop and the collection. What breaks without it: a frame bought replaces the one worn without being asked; a special frame says nothing of where it comes from; a frame in the collection can't be tried on. Read as: flavor text is for every frame there is, not only new ones (the coordinator's reading); the text to tidy is "All frames"'s note, which named the founder's frame alone; the how-to-get box is on a special frame's card in the catalog and in its preview. The 126 lines of flavor text and the two how-to-get lines are Claude's wording, not the human's, but for "Christmas 2026"; they are in `docs/research/mocks/34e/flavor.py`, which `export.py` writes into `src/dabloons/frames.ts` (`flavor`, `SPECIAL_HOW`) and which stops the export if a frame has no line. Built: `buyFrame` (`src/dabloons/shop.ts`) no longer wears; a card in the shop and the collection has its name, tier and price in a row over the picture and its button under it (`shop.tsx`, `collection.tsx`, `shop.module.css`, `.head`); the Buy button reads "Buy", then "Buy for 750?"; `FramePreview` shows the flavor text and, for a special frame, "How to get it"; the collection's pictures open it (`FrameLook`). No migration, no new number: the box and the spacing use the kit's chip's and this file's own values. Removes: the purchase's wearing, the price on the Buy button.
- **34m, fifteen legendaries drawn again** (2026-12-26). The human: "can i get a redraw on these (not extravagant enough): molten, honeycomb, cherry blossom, gilded, nebula, actually most of the legendaries need to feel extravagant (aurora feels pretty good )". Who uses this: every player who sees a legendary in the shop or round a row, and the players who own one. What breaks without it: the dearest tier looks no richer than an epic, so saving 2,000 for one isn't worth it. Read as: the five named plus the plainest of the rest, with Aurora as the bar (the coordinator's reading); Phoenix, Champion and Dragon were Claude's pick of the plainest. Shown as before and after pictures first; the human, of the eight, 2026-12-26: "sure good to go everything including frame change". Each is drawn in `docs/research/mocks/34e/legend.py` (a ring whose colour runs along it, two thin lines, a drawing repeated along the top and bottom edges, four corner pieces and a centre piece; Dragon stays a doodle, the human's pick of style) and `export.py` puts it in place of the drawing of the same name, so the frame's id, price and owners stay. No migration, no change to `frames.ts`. Then the other seven but Aurora, the bar (Brass works, Marquee, Fireworks, Disco, Lanterns, Synthwave, Treasure hoard): the human, "run the next legendary ones too", and of their before and after, "the fireworks one i dont rlly like the city motif just have more firework types otherwise dploy/merge"; Fireworks' bottom edge is a fountain, a pinwheel, a willow shell and a sparkler in place of the skyline.
- **34n, fifty more frames** (2026-12-26). The human asked for GPT to come up with "another, let's say, $50 frames [...] including the flavor text and whatever". Who uses this: every player who opens the shop, and those saving for a frame. What breaks without it: a player who has bought the frames they like meets the same 124 in their daily five. GPT wrote the fifty names, tiers and flavor lines (14 uncommon, 17 rare, 12 epic, 7 legendary); its usage ran out, and on "pick up the rest of it yourself" Claude drew them. The human judged them on a page of pictures in three rounds: "definitely the basic ones", with fifteen kept as first drawn (Air Mail, Cuckoo Clock, Ant Farm, Blue Willow, Moth Collector, Silk Road, Deep Dive, Tudor Maze and the seven legendaries); of the other thirty-five drawn again plainly, "motif placement is the same on all of them and some of the motifs are just too tiny to make an impact esp on wider screens"; and of those laid out again, five to change (Wash Day, Bin Night, Grocery Run, Alpine Lift, Hair Salon), "otherwise yeah seems fine"; and of those five changed, "looks fine". Drawn in `docs/research/mocks/34e/flat_i.py` (the fifteen) and `flat_j.py` (the thirty-five) with `flat_i_kit.py`; `export.py` writes them after the others. No migration: a purchase holds a frame's name, and which frames there are is the app's. A player's five are picked from the frames of a tier, so they can change on the day this goes live.
- **34o, the founder's frame drawn fuller** (2026-12-26). The human: "now i feel like my frame is a bit empty in detail can we embellish it a little as well". Who uses this: the founder, and everyone who sees their row. What breaks without it: on a wide row all its drawings stand at the two ends, so the middle is bare. Everything 34h drew stays. Between the ends come a red bridge, a pagoda among pines, cranes, a mountain in clouds, paper lanterns, koi, lotus and a second heron, over a band of waves (`docs/research/mocks/34e/founder.py`, "Round six"). The middle shows as many drawings as fit whole, so a phone keeps the ends, the waves and one lotus. Shown beside the old one on a page of pictures: "ok looks good". The id, the owner and the flavor line stay; no migration.

## Source
- The human's words and answers above.
- `docs/DECISIONS.md`: Points ledger (append-only, unique, a balance is a sum), Row-level security in `private`, Styling (drawn art keeps its own colours).
- `docs/DESIGN.md`: "A calm frame, loud moments"; a pop-up for something earned is a moment.
- `docs/SOURCES.md`, WCAG 2.2: 1.4.3 (contrast), 2.3.3 (motion), 4.1.3 (the pop-up is a status message).

## Design (34b and 34c)
- `private.dabloon_ledger`: one row per payment (player, reason, day, amount), unique on player, reason and day, where a weekly row's day is its Monday. The balance is the sum. It goes with the account.
- `private.dabloon_seen`: one row per player, the last payment their pop-up showed, so a payment whose reply was lost is shown next time and never arrives silently.
- One route works out what is due from the runs and the points ledger, writes it with `on conflict do nothing`, and returns the balance and the payments not yet seen. The app calls it on opening and after a finished game. No scheduler, as the points ledger has none.
- **Security change, for the human's approval:** the two tables, row-level security on; `plor_app` may read and add rows in the ledger, never change or delete them, and read, add and change rows in `dabloon_seen`. No other role gets anything. The server alone decides amounts; the browser sends none.
- **Known limit:** three accounts run by one person still make a board that pays. Dabloons can't be traded or bought, so it gains that person only their own frames.

## Design (34d, the shop; approved by the human, 2026-12-24)
Asked "Approve building the frame shop, database change included?", the human picked "Yes, build it": these 8 frames, "plus a table of purchases and a worn-frame field".

Mock: `docs/research/mocks/34d/`, playable at https://claude.ai/artifact/RKtWaYQYFekyhgyvHdwrwB (private).
- **Opening it.** The coin counter becomes a link to `/shop`, in the top bar and the sidebar. No fifth tab.
- **The page.** Three cards, Common, Rare and Legendary. Each frame is shown round the player's own row, with its name and one button: the price; the price greyed with "400 to go" when they can't afford it; "Wear" once bought; "Wearing", which takes it off.
- **Buying** takes two presses, the second on "Buy for 750?", because it can't be undone. A frame just bought is worn at once (until 34l: now only on Wear). One frame is worn at a time.
- **Where it shows.** Round the player's row on every board, today's, yesterday's, the weeks' and the overall, for everyone who can see that board, and round the name at the top of Me and of their profile. A framed row gets room above and below so nothing covers the next row.
- **Frames, eight to start,** from the frames mock (https://claude.ai/artifact/QQAgLPK7JGLcRkCE8cLqrX): Ticket and Taped note common; Circuit, Neon and Vines rare; Frost, Molten and Gilded legendary. Drawn in code; painted art could replace one later and the shop stays the same. Under reduced motion they stand still.
- **What a frame costs and is** lives in code (`src/config/tunables.ts` and one file of frames), so a new frame needs no migration.
- `private.dabloon_purchase`: one row per frame bought (player, frame, price paid, when), unique on player and frame. A balance becomes the ledger's sum less the purchases'.
- `private.profile.frame`: the frame worn, or none. It references the player's own purchase, so no one can wear a frame they haven't bought, whatever the browser sends.
- Buying locks the player's profile row, then checks the balance and writes, so two presses at once can't spend the same dabloons twice.
- **Security change, for the human's approval:** the new table, row-level security on; `plor_app` may read and add rows, never change or delete them. `plor_app` may also update `profile.frame`. No other role gets anything. The browser sends only a frame's name; the server decides the price. The merge applies its migration.

Claude's calls, for the human to change: no refunds; a price change later doesn't touch what was bought; the frames mock's five rarities become the three that have a price.

## Design (34e; built overnight, 2026-12-25, on "just pick everything that you think is right")
The human's words, 2026-12-25:
> "I want the shop to be implemented, and how we're going to do it is not all 100 are going to be available at once to buy. There's going to be a rotating shop every day. Rotating shop should have 5 frames, and it should be pretty much like random, but with odds. So like X% for uncommon, rare, and legendaries to appear in the shop. And if you already own items, the way you should sort it out is like you calculate it by like percentage, starting with the highest first. So you start by calculating, oh, is there going to be a legendary? If not, okay, is it going to be an epic? That way it's like future proof and it doesn't fuck with the percentages if we add a bunch of new frames. And then just a way to equip the frames needs to be built on the site. Should be in the profile area, or like, yeah, where you have like a collection. [...] I give you permission to just do whatever's recommended and I'll review it later. So just chug along, just pick everything that you think is right."

And on merging: "Yeah, just merge whatever. I'll just come back and I'll review everything in the morning. You can do whatever you want, including merging."

This replaces answer 6's "every frame is in the shop all the time". On the frames themselves: "Framed rows get extra room" (a card whose text was "A row with a frame gets about 20px of space above and below, and I cap every frame's art to that"), and his notes on each batch, which the drawings in `docs/research/mocks/34e/` already hold.

- **The frames.** 125 in four tiers (35 uncommon, 43 rare, 31 epic, 16 legendary): the 100 the human judged, and 25 more drawn the same night on "just for good measure, build an extra 25 frames" (`flat_h.py`, 101 to 125: Rocket launch to Treasure hoard), which the human has not seen; their themes and tiers are Claude's (answer 15). Each is a file in `src/app/frame-art/`, written with `src/dabloons/frames.ts` by `python3 docs/research/mocks/34e/export.py .` from the drawings; a page loads only the frames it shows. No frame draws more than 20px above or below its row, so a framed row has 22px there.
- **The daily shop.** `/shop` shows five frames, the player's own five for that day (the site's day, Pacific time), none of which they had before the day began. For each of the five the tier is rolled from the dearest down: a legendary 4% of the time; if not, an epic 12% of the time; if not, a rare 30%; otherwise an uncommon. Then a frame of that tier is picked evenly from those the player lacks. The odds never depend on how many frames a tier has. A tier with nothing left gives its slot to the next cheaper one, then to a dearer one; a player with fewer than five frames left is offered those. The rolls are a hash of the player, the day and the slot, so nothing is stored and the same player sees the same five all day; a frame bought today stays in today's shop, as owned. The server refuses to sell a frame that isn't in the player's shop today.
- **The collection.** A card on Me, under the player's header: every frame they own round their own row, dearest tier first, with "Wear" or "Wearing" (which takes it off), a count ("3 of 100 frames") and a button to the shop. The header takes the frame on or off at once. The shop links to it.

Claude's overnight decisions (answers 7 to 15), with what wasn't taken:
7. **Prices:** uncommon 500, rare 750, epic 1,250, legendary 2,000. Rare and legendary are answer 6's; the two new tiers sit between. Not taken: one price for all; cheaper tiers at 250 (no frame is common any more).
8. **The odds:** 4%, then 12%, then 30%, else uncommon, which comes to about 4% legendary, 12% epic, 25% rare and 59% uncommon a slot, and a legendary in about one shop in five. Not taken: odds that follow how many frames a tier has (the human ruled it out); a promised legendary every so many days.
9. **Each player has their own five.** "If you already own items" only works per player. Not taken: one shop for everyone, which would show owners frames they can't buy.
10. **No stored shop.** The five are worked out from the player and the day. Not taken: a table of each day's offers, which needs a migration and a security change for nothing a player can see.
11. **The eight frames of the first shop** keep their names, so what a player bought stays theirs and stays worn; their drawings are the new flat ones. Their tiers are the judged ones: Ticket and Taped note uncommon (were common), Neon and Frost epic (were rare and legendary). Nobody is charged or refunded the difference. Not taken: keeping the old drawings beside the new.
12. **The collection is on Me**, not a page of its own, and shows only what is owned. Not taken: all 100 greyed out, which gives the shop's surprise away.
13. **No frame changes its row's fill** but Ticket, Taped note and Neon, which the human kept as they were: a row keeps its theme's own fill and words, so every theme's contrast holds. The paper frames' faint tint was left out for that.
15. **The 25 extra frames' themes and tiers** are Claude's: 9 uncommon, 9 rare, 4 epic, 3 legendary, all flat, none a repeat of the 100. They are in the shop with the rest; one the human dislikes is taken out of `flat_h.py` and exported again, and a player who bought it is the open question then.
14. **The eight old drawings** (`src/app/frame-art.tsx`) are removed with their textures; nothing else used them.

Who uses it: every signed-in player with dabloons. What breaks without it: the shop sells eight frames in a style the human moved on from, and a player with more than one frame can only change it on the shop page.

## Design (34g; the human's review of the live shop, 2026-12-25)
The human's words, 2026-12-25, looking at plor.app:
> "in the shop, clicking a frame should show examples of how it looks on a mock leaderboard and bio/other places where it can go. also i just realized i dont really want frames to shift the actual text in leaderboards like how this coffee mug is doing that, so please adjust frames so that the text inside isnt shifting"

> "rarities should be displayed with different color symbols, not just text that's the same color. there should also be clear odds displayed in the shop. also the shop and streak fall under the "Me" headline when i think that's not necessarily appropriate for what the pages are."

> "also create a shop tab in the left taskbar with the other stuff (wtih a hover anmiation as well)"

> "u should be able to look at a catelog list of all the possible frames out there grouped by rarity in case someone wants to save up for one specifc one"

These were asks, not questions, so no round was held; where one read more than one way the pick is below as an answer, each easy to change.

- **No frame moves its row.** A framed row is where a plain one is and as wide, with its picture, name and points in the same spots. 34e gave a row room at its sides for what its drawing stuck out by; that room is gone (`sides.json`, `export.py`'s side rule), and a frame's own rule may no longer set a margin or padding at all (Ticket set its own padding). A drawing still reaches past its row's sides; it lies over what is beside the row and is cut at the edge of the page's column (`main`) and of the right column, so no page scrolls sideways. The 22px above and below a framed row stay: the human picked them ("Framed rows get extra room").
- **The preview.** A press on a frame's picture in the shop, today's five or the catalog, opens a dialog: the frame's name and rarity, "On a leaderboard" (the player's own row in the frame between two made-up plain rows) and "On your profile" (the header card in the frame with a made-up friends count and bio line). Those are the two places a frame shows.
- **Rarity symbols.** A rarity's chip starts with its own shape in its own colour: a green dot (uncommon), a blue diamond (rare), a purple star (epic), a gold crown (legendary), the same in every theme, in the shop, the preview and the collection. The name stays beside it.
- **The odds** are under today's five: "Odds for each of the 5 frames", a chip a rarity with the chance a slot holds it, 4%, 11.5%, 25.3% and 59.1%, worked out from `SHOP.odds`.
- **The catalog.** A second card on `/shop`, "All frames": a heading a rarity, the dearest first, with how many frames it has and their price, shut until pressed; open, every frame of that rarity round the player's own row with its name and "Owned" on those the player has. A press on one opens the preview. This takes back answer 12's "not taken: all greyed out, which gives the shop's surprise away": the human wants a player able to save up for one.
- **The headings.** `/shop` reads "Shop" and `/streak` reads "Streak" where they read "Me". The shop's "‹ Me" link is gone, as the shop is a tab now; Streak keeps its link.
- **The Shop tab** is in the sidebar after Live (a bag; under the pointer it fills in, gets a face and a sparkle, as the other tabs' icons change). A phone's tab bar keeps its five: the coin in the top bar opens the shop there.

Answers 16 to 20 are Claude's picks (the human can change any):
16. **Side art is cut, not shrunk.** Not taken: redrawing every side piece to stay inside its row, which loses the mug, the toucan and the like; keeping side room on boards only. *Superseded by 34j, 2026-12-25: the human asked that no art go past the shop card, so side pieces are now moved in and seated on corners, and side measuring is back in `measure.mjs`.*
17. **The preview shows two places**, a board and the profile card. Not taken: a comment (frames don't show there, answer 6).
18. **The odds shown are a slot's real chances** (4, 11.5, 25.3, 59.1), not the roll's steps (4, 12, 30), which don't add to 100.
19. **The Shop tab is the sidebar's only.** Not taken: a sixth tab on a phone, where five already fill the bar.
20. **The catalog is on `/shop`, shut by rarity**, so the page loads only the drawings looked at. Not taken: a page of its own; all 125 open at once.

Who uses it: every signed-in player. What breaks without it: a framed row's name starts further right than its neighbours'; a player buys a frame without seeing it on a profile, can't tell what else exists to save for, and reads rarity only as a word.

## Design (34i; frames on comments and the week's board, 2026-12-25)
The human, wearing the founder's frame on the live site: "i see but it should also appear in comments, group leaderboards as well and my fram eisnt reflected there". It replaces answer 6's "not on comments".

**Who uses this?** Every player who wears a frame, and everyone who reads their comments or a week's board. **What breaks without it?** A frame bought with a week's dabloons shows on Today's and Yesterday's rows only: a week's board is a graph with no rows, and comments, where a player is seen most, show none.

24. **Comments wear their author's frame**, in a day's thread and in the feed, as a board row does: the row is the comment's own, the art drawn against it. A comment just posted has none until the thread is read again, once Undo's time is over.
25. **The week's board** (the human, on a card, over "Framed rows under the graph" and "Leave the weekly graph alone"): "Framed rows replace Show table". The button beside a week's date chip now reads Show standings and opens that week's ranked rows, each in its frame, under the graph. The table of running totals by day leaves the page. *Claude's decisions:* the button's words, since it no longer opens a table; and the table stays for screen readers alone, always there under a graph, since it is the graph's long description (SOURCES.md, WAI Images Tutorial, Complex Images, "Long descriptions"; M14 14b-14, answer 17) and the rows give only a week's totals. A found player is no longer bold in it (14b-14's criterion): nothing shows it.

26. **The founder's tier and the count** (the human, 2026-12-25): "The founder should just have like a founder tier, and then instead of a legendary like icon like the rest of them, the icon should just be like the plur stamp. And it says blank out of 125 frames. Technically, it still counts as a frame, so it should be 126. And I own one of them." The chip reads Founder under the frame's own seal, Plor's three petals in white on the seal's red; the collection counts every frame owned of all 126. It replaces 34h's count of 125. *The tier's name and symbol are superseded by 34k, 2026-12-26: it is Special, under Plor's logo; the count of 126 stands.*
27. **The founder's dabloons** (the human, 2026-12-25): "Also give me 9999999 doubloons because I'm the creator of the app." One payment of 9,999,999 to the account `jasonex64`, by a migration, as 34h's frame was given. *Claude's decisions:* it is added to the balance, not the balance set to it, as "give me" reads and as the ledger works (a sum of payments); it is a reason of its own, `founder`, which the app never pays; and it is marked as shown, since the pop-up draws a day's, a week's or a mission's pay. Marking it shown also marks any older payment the pop-up had not shown yet.

Not in 34i: the Members list of a group, Friends today, and the friends list keep plain rows; the human named comments and boards.

## Design (34h; the founder's frame, 2026-12-25)
The human: "give me a founder only frame (it can be listed in the shop as unavailable to buy) i want it to have a few motifs like a manta ray i want it to look ethereal and try a few diff styles besides the basic line art one". Then, over five rounds of drawings (`docs/research/mocks/34e/founder.py` keeps every round): "i want some floral elements to it as well, and a puzzle motif. maybe in a inkwash style"; "there should be a motif to say im the creator it doesnt have to be so nail-onthehead like a crown"; "go brushstroke style, with the plor logo being on the corner bottom left and a bit bigger [...] kind of like a nice water temple/shrine the paintbrush is cool it can be kinda diagonal along the vertical edge"; "lets do moonlit shrine, and then add a bird/heron somewhere and then do more florals. the manta ray is a bit wide as well maybe have a few like a school and make it less fat". Asked whether "founder only" is their account alone: "yeah just my account u can build it".

- **The drawing** is the last round's: an indigo ink-wash border of two brush sweeps, a red seal of the Plor petals on the bottom left corner, a brush along the left edge, a shrine gate under a moon, a blossom and maple branch, a school of three mantas, a stone lantern, irises, a heron, a koi, lotus, two locked puzzle pieces and drifting petals. It is frame 126, id `founder`, written out by `export.py` like the others.
- **Not for sale:** `FOUNDER_FRAME` (`src/dabloons/frames.ts`) is never among a day's five (`rotation.ts`), so buying it is refused as not offered. The catalog lists it first, in a fold of its own, "Founder", "Not for sale"; it can be tried on there like any frame. *34k: `SPECIAL_FRAMES` replaces `FOUNDER_FRAME`, and the fold is "Special".*
- **Whose it is:** a row in `private.dabloon_purchase` at price 0, written once by the migration for the account named `jasonex64` (the human's, the site's first sign-up, read on the hosted database through the connector: two admins, of which this is one). The price rule becomes "more than 0, or the founder's frame at 0". It is worn and taken off like a bought frame.
- **In the collection** it comes first, with a "Founder" chip where a rarity's would be, and is not counted among the 125 there are to collect.

Answers 21 to 23 are Claude's picks (the human can change any):
21. **Given by a migration to one username**, not to every admin (there are two) and not by a rule the app checks on each read. Not taken: an environment variable; a `founder` column.
22. **No rarity**: a "Founder" chip. Not taken: a fifth rarity with its own symbol, for one frame.
23. **The seal lies over the row's bottom left corner by about 10px and the brush about 6px past its left side**, where a narrow column cuts it. Not taken: keeping both outside the row, which shrinks the seal the human asked to be bigger.

Who uses it: the human, on every board and their profile; every player sees it in the catalog. What breaks without it: nothing marks the site's maker apart from a frame anyone can buy.

## Acceptance criteria
34a:
- [x] The mock pays each day, the bonus and a Monday as Numbers says, with and without reduced motion, and doesn't scroll sideways at 390, 720 and 1280px: `node docs/research/mocks/34a/check.mjs <folder>` exits 0.
- [x] The human has picked a coin and said yes to the look: answer 5.

34b:
- [x] Days 1 to 8 of a streak pay 10, 15, 20, 25, 30, 35, 40, 40, and the day after a missed one 10 (db test).
- [x] A second game the same day pays nothing; the last of the three pays 10; a day with only two games pays no bonus (db test).
- [x] Two requests at once pay once (db test with two open connections).
- [x] A payment not yet acknowledged comes back on the next call; an acknowledged one doesn't (db test).
- [x] `plor_app` can't update or delete a ledger row, and the Data API roles can't read either table (database test).
- [x] The pop-up shows by itself after a finished game, and the counter ends on the balance, on a phone and a computer and under reduced motion (e2e, `@visual`).

34c:
- [x] A player in ten groups is paid for one group place, the best (db test).
- [x] A board with two scorers pays nothing; with three it pays 100, 60, 40; a fourth gets 10; a tie for 1st pays both 100 (db test).
- [x] A friend added after the week ended changes no place and doesn't make a board of two pay (db test).
- [x] A week pays once, whenever it is asked for (db test).
- [x] A week's payments show together in one pop-up with the place on each board, and the counter ends on their sum, on a phone and a computer (e2e, `@visual`).

34d:
- [x] The mock buys, wears and takes off a frame as the design says and doesn't scroll sideways: `node docs/research/mocks/34d/check.mjs <folder>` exits 0.
- [x] The human has said yes to the design and its security change: "Yes, build it".
- [x] Buying takes the price off the balance; too few dabloons, a frame already owned or an unknown one is refused and changes nothing (db test).
- [x] Two purchases at once with dabloons for one: one succeeds (db test with two open connections).
- [x] A player can't wear a frame they haven't bought, and `plor_app` can't change or delete a purchase (database test).
- [x] A friend and a group member see the frame round the player's row on each board, and on their profile (db test and e2e, `@visual`).
- [x] Every frame keeps the name and points at 4.5:1 or more in every theme (test: its fill in every theme; what is drawn over it, in Paper and Night).

34e:
- [x] The human judged the 100 frames and said to build them: "We can implement it."
- [x] Every frame has a drawing whose rules reach no other frame or the row's fill and words, and whose named shades are its own (`src/app/frame-art.test.ts`).
- [x] No frame draws more than 20px above or below its row (`node docs/research/mocks/34e/measure.mjs F1 F2 F3 F4 F5 F6 F7`, after each `flat_*.py` has written its preview), and none scrolls a phone sideways: a row keeps room at its sides for all but 12px of what its drawing sticks out by (`frame-art.test.ts`; e2e on Me with all 125).
- [x] The same player gets the same five different frames all day and others the next; never one they had before the day; each slot's tier follows the odds from legendary down; an empty tier's slot goes to the next (`src/dabloons/rotation.test.ts`).
- [x] The server sells only a frame in the player's shop today, and offers nothing owned before today (db test).
- [x] (wearing at once ended with 34l, below) A player buys one of today's five in two presses, wears it at once, and changes it and takes it off in the collection on Me, on a phone and a computer (e2e, `@visual`).
- [x] A friend and a group member see a frame of each way of drawing round the player's row and on their profile (e2e, `@visual`).
- [x] Every one of the 125 keeps the name and points at 4.5:1 or more over what it draws, in Paper and Night (e2e); the three with a fill of their own, on that fill (`src/app/colors.test.ts`).

34g:
- [x] No frame's own rule sets a margin, padding, inset, width or transform on its row (`src/app/frame-art.test.ts`), and all 125 rows in a collection start and end where the others do, as do the picture, the name and the points' end (`e2e/shop.e2e.ts`); no page scrolls sideways at 390px.
- [x] A press on a frame's picture opens the preview with a sample board and a sample profile in that frame; Close shuts it (e2e, `@visual`).
- [x] The shop lists the four odds, 4%, 11.5%, 25.3%, 59.1% (e2e).
- [x] The catalog holds every frame under its rarity, shut until pressed, and one is previewed from it (e2e, `@visual`).
- [x] `/shop` is headed "Shop" and `/streak` "Streak" (`e2e/headings-invites.e2e.ts`); the sidebar lists Shop after Live and a phone's bar does not (`e2e/shell.e2e.ts`).

34h:
- [x] The founder's frame is never in a day's five, over 2,000 days with every other legendary owned (`src/dabloons/rotation.test.ts`), and buying it is refused (`src/dabloons/shop.plor-app.db.test.ts`).
- [x] A row for it at price 0 takes nothing off the balance and is worn; a player without one cannot wear it (the same file). The database takes price 0 for it alone (`supabase/tests/frame_shop.test.sql`).
- [x] The catalog lists it under "Founder" with "Not for sale" and no button but its preview, which shows no rarity (`e2e/shop.e2e.ts`, `@visual`).
- [x] Its row moves nothing and keeps its words at 4.5:1 in Paper and Night (`e2e/shop.e2e.ts`, with the other 125); its drawing passes `src/app/frame-art.test.ts`; `node measure.mjs F12 F12` gives 0 over 20px.

34i:
- [x] A comment carries the frame its author wears, or none, in the thread, in the feed and in the answer to a post (`src/app/api/comments/route.db.test.ts`).
- [x] A framed comment draws its art in a group's thread and in the feed, its words inside the row, with no sideways scroll, at phone and computer size (`e2e/shop.e2e.ts`, `@visual`).
- [x] A framed comment's menu opens over the framed comment after it and Delete is pressed; a count of 9,999,999 stays on one line in its pill at 320px (`e2e/shop.e2e.ts`).
- [x] Show standings opens a week's ranked rows under its graph and Hide standings shuts them (`e2e/leaderboard-graph.e2e.ts`); the rows are the board's own, which wear frames (`e2e/shop.e2e.ts`, "This week").
- [x] (34i; the name and symbol changed by 34k, below) The founder's chip reads Founder under a seal of three petals, with no rarity (`e2e/shop.e2e.ts`, `@visual`), and the collection counts all frames owned of `FRAMES.length`, 126 (the same file).
- [x] The ledger takes a `founder` payment on any day, once a day, and still refuses an unknown reason (`supabase/tests/dabloons.test.sql`). The migration's payment, run in a rolled-back transaction against a local account named `jasonex64` with 10 dabloons: balance 10,000,009, nothing left for the pop-up.

34k:
- [x] A special frame's chip reads Special under Plor's logo, with no rarity, and the catalog's Special fold lists the founder's frame and Knitted scarf, each "Not for sale" (`e2e/shop.e2e.ts`, `@visual`; CI).
- [x] No special frame is in a day's five, over 2,000 days with every other legendary and epic owned (`src/dabloons/rotation.test.ts`), and buying either is refused (`src/dabloons/shop.plor-app.db.test.ts`, 9 passed).
- [x] Knitted scarf may be a row at 0 and a frame that is not special may not (`supabase/tests/frame_shop.test.sql`; `npm run test:sql` PASS, 1,071).
- [x] The migration's insert, run on a local stack in a rolled-back transaction with two accounts (one of which had bought the scarf for 2,000) and one user with no profile: 2 scarf rows for 2 profiles, the bought row still at 2,000, the other at 0, none for the user without a profile.

34l:
- [x] A frame bought is owned and not worn until it is worn (`src/dabloons/shop.plor-app.db.test.ts`, 9 passed), and in the browser its button reads Wear after buying, with no Wearing until that is pressed (`e2e/shop.e2e.ts`, `@visual`, phone and desktop, 5 passed locally).
- [x] A frame's price is above its picture and its Buy button below it (`e2e/shop.e2e.ts`, by their boxes).
- [x] A preview shows the frame's flavor text; a special frame's card and preview say how it is got, and no other frame's does (`e2e/shop.e2e.ts`).
- [x] A press on a frame's picture in the collection opens the same preview (`e2e/shop.e2e.ts`).
- [x] Every frame has a line of flavor text: `export.py` stops if the names in `flavor.py` and the frames differ; `npx tsc --noEmit` holds `flavor: string` on every row of `FRAMES`.

34m:
- [x] The fifteen keep their ids and tier: `python3 export.py ../../../..` leaves `src/dabloons/frames.ts` unchanged (`git diff --stat src/dabloons/frames.ts`, empty) and rewrites only their fifteen files in `src/app/frame-art/`.
- [x] None is over 20px above or below its row or 12px at a side: `node measure.mjs L1 L2`, 15 ok, 0 over.
- [x] A row's words keep 4.5:1 over each of them, light and dark (`e2e/shop.e2e.ts`, "every frame keeps its row's words at 4.5:1", 5 passed locally), and each frame's art still names only what it carries (`src/app/frame-art.test.ts`, passed).

34n:
- [x] The shop has fifty more frames, each with a name, a tier, a line of flavor text and a drawing: `python3 export.py ../../../..` says 176 frames, and `src/app/frame-art.test.ts` passes.
- [x] No other frame's drawing, name, tier or line changes: `git diff --stat` on `src/app/frame-art/` lists only the fifty new files, and `src/dabloons/frames.ts` only gains lines.
- [x] None is over 20px above or below its row or 12px at a side: `python3 flat_i.py`, `python3 flat_j.py`, then `node measure.mjs N1 N2`, 50 ok, 0 over.
- [x] A row's words keep 4.5:1 over each of them, light and dark, and none moves its row (`e2e/shop.e2e.ts`, passed on PR #427's CI).

34o:
- [x] Only the founder's drawing changes in the app: `python3 export.py ../../../..` leaves `src/dabloons/frames.ts` as it was, and in `src/app/frame-art/` changes `founder.json` alone.
- [x] It is within 20px above and below its row and 12px at a side: `python3 founder.py`, then `node measure.mjs F13`, 1 ok, 0 over.
- [ ] Its row's words keep 4.5:1, light and dark, and it moves nothing in its row (`e2e/shop.e2e.ts`, on the PR's CI).

## Out of scope
- Pay for live games: they pay through weekly missions (34f, `M34-34f-missions.md`).
- Spins, comment frames, emotes, buying with money, trading, gifts.
- Dabloons on boards, profiles or the feed.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 10, +5 a day, 40 from day 7 | the daily amount | Claude's draft, shown to the human 2026-12-24; approved with this ticket (answer 5) |
| 10 | all three games in a day ("a small number") | the same |
| 100, 60, 40, 10 | weekly places 1, 2, 3 and the rest | the same |
| 2 a week | the most weekly payments | the same |
| 3 | scorers a board needs to pay | the same |
| 2026-12-24 | the launch day; earlier days pay nothing | the day the ticket was approved |
| 750, 2,000 | a rare and a legendary frame | answer 6 |
| 500, 1,250 | an uncommon and an epic frame | 34e, answer 7, Claude's overnight decision |
| 5 | frames in a player's daily shop | the human, 2026-12-25: "Rotating shop should have 5 frames" |
| 4%, 12%, 30% | a slot's chance of a legendary, then an epic, then a rare | 34e, answer 8, Claude's overnight decision |
| 180, 150, 120 points; 12 friends | the preview's made-up board and profile (34g) | 150 is the shop sample's (34d's mock); the rest are Claude's, 30 either side and a plausible count |
| #2e9e5b, #2f7fd6, #8b5bd6, #d6951a | the rarity symbols' green, blue, purple and gold (34g) | Claude's call, by eye on a chip in Paper and Night; the name is beside each |
| 9,999,999 | the founder's payment (34i) | the human: "give me 9999999 doubloons" |
| 12px at a row's side; 8, 30, 52, .3 in `kit.py`'s `tuck()` | frame art's side limit and how pieces are seated (34j) | 12: the shop list's side padding (`src/app/shop.module.css`, `.goods`), after the human's "I don't want it ever extending the border of the like shop screen"; the rest are drawing choices explained at `kit.py`'s `SIDE` |
| 0 | what the founder's frame costs (34h) | it is given: "a founder only frame" |
| 22px | room above and below a framed row | "about 20px", the human's pick, plus the ring's 2px past it |
| 2.4 s, 2 s, 4 s | how long the daily, all-three and weekly pop-ups stay | the mock, by eye |
| 0.5 s | two presses closer than this are one, so a double tap buys nothing | Claude's call; Windows' default double-click time |
| 620 ms, 45 ms apart; 6, 4, 10 coins | the coins' flight | the mock, by eye |

What that comes to: a player who finishes all three games every day makes 245 in their first week (10 to 40, plus 7 × 10) and 350 in each later one (7 × 40, plus 7 × 10), and up to 200 more from the boards.

## Plan
1. 34a's mock → verify: `check.mjs`.
2. The human's pick and approval → verify: quoted here.
3. 34b, tests first → verify: its criteria.
4. 34c, tests first → verify: its criteria.
5. 34d's questions, then its own section.

## Removes
34b to 34d: nothing, no code is replaced. 34e removes `src/app/frame-art.tsx` (the eight old drawings and their shared textures, `FrameDefs` in the shell), each old frame's rules in `frame.module.css`, the `common` price, and the shop's card per tier. 34g removes the side room a framed row kept (`docs/research/mocks/34e/sides.json`, `export.py`'s `SIDES` and its side rule, `measure.mjs`'s side measuring, the side-room test in `frame-art.test.ts`), Ticket's own padding, the shop's "Shop" h2 and its "‹ Me" link. 34h removes nothing: the price rule is widened for one frame, no code is replaced. 34i removes the look of the week's table (`race.module.css`, `.scroll`, `.table`, `.yourRow`, `.foundRow`) and its bold row for a found player; `RaceTable` stays, for screen readers.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Points ledger: a row is written once its day is closed | A daily payment is written as soon as a game is finished | The pop-up has to show it then; a finished run doesn't unfinish, and the streak on a day can't change later, so the amount is the same whenever it is asked for |
| The mock: "+10" at 44px, game icons at 34px, a counter that counts up in 0.3 s and bumps, 0.35 s before the next pop-up | 30px, the app's 24px `GameIcon`, the app's `CountUp` (0.6 s), no bump, the next pop-up at once | The kit's largest size (`src/app/font-sizes.test.ts`), and one way to do each thing |
| The mock's pop-up shows whenever it is due | It waits while a game covers the counter or the tab is out of view, and one cut short shows again | "It shouldn't just be like passively deposited into your account" |
| The frames mock: Frost's fill is 22% ice over the card | 16% | At 22% the name falls under 4.5:1 in two of the borrowed schemes (`src/app/colors.test.ts`) |
| The shop mock: "Buy for 750?" and the rest of its words, a place badge on the sample row | The same words; no badge, and the sample's "150 points" is kept as part of the picture, hidden from screen readers | The player has no place in a shop |
| The mock's Monday names the group, "3rd in Book club" | "3rd in a group" | A payment holds its player, reason, day and amount; a name would need a column, so a migration, and the group can be renamed or gone by the time it shows |
| 34e. The drawings: a row 56px tall with its own name, avatar and points classes, Ticket's stub drawn on `.pts` | The app's own row; Ticket's stub is on the row's points (`frame.module.css`) | The app marks its row up itself |
| The drawings: some frames ask for room at their sides by eye (`margin: 0 Npx`), and Ticket for padding | No frame's rule moves or resizes its row; side art lies over what is beside it and is cut at the column's edge | 34g, the human: "i dont really want frames to shift the actual text" |
| The drawings: Bedtime and Paper cranes tint the row 6% | No tint | Answer 13: a row keeps its theme's fill, so its words keep the theme's contrast |
| 34h. The drawing (`founder.py`, round five) | The same, through `export.py` | No difference |
| 34h: the founder's frame as drawn in round five | The same with the middle of a wide row filled and a band of waves (34o) | The human, 2026-12-26: "a bit empty in detail" |
| 34d: "nothing is free", every purchase costs more than 0 | The founder's frame alone may be a row at 0 | It is given, and a price would come off the human's balance |
| 34e: Knitted scarf is an epic sold in the daily shop; 34i: a Founder tier under the frame's red seal | Knitted scarf is special, never offered or sold, and given to every account there is; the tier is Special under Plor's logo (34k) | The human, 2026-12-26: "rename \"founder\" tier to just \"special\" tier [...] make knitted sweater a special frame, and give it to every single existing account". That special means not sold is the coordinator's reading; a player's five can change on the day this goes live, as one epic leaves the pool |
| 34d and 34e: a frame bought is worn at once; the Buy button is the coin and the price; a card's name and tier are beside its button | A frame bought is worn only on Wear; the price is over the picture with the name and tier, the button reads Buy (34l) | The human, 2026-12-26: "u should not auto wear frames u buy", "title of the frame and rarity and cost should go above the image" |
| 34e: Gilded, Molten, Cherry blossom, Honeycomb, Nebula, Phoenix, Champion and Dragon as judged in batches 2 to 7 | Those eight, and Brass works, Marquee, Fireworks, Disco, Lanterns, Synthwave and Treasure hoard, drawn again with more to them (34m, `legend.py`) | The human, 2026-12-26: "not extravagant enough [...] most of the legendaries need to feel extravagant" |
| 34e and 34i: 125 frames and the founder's, 126 | 176, fifty of them named and given a line by GPT and drawn by Claude (34n) | The human, 2026-12-26, above |
| Answer 6: a frame shows "not on comments" | Comments wear their author's frame (34i) | The human, 2026-12-25, above |
| M14 14b-14, answers 17 and 25, and WAI Complex Images, "Long descriptions": Show table opens the week's running totals by day, for everyone | Show standings opens the week's ranked rows in their frames; the table is read by screen readers alone | The human, 2026-12-25: "Framed rows replace Show table". A sighted player no longer has each day's numbers as text, only the graph |
| Answer 6: "every frame is in the shop all the time", common 250 | A daily five; no common tier | The human, 2026-12-25, above |

## Evidence
34n, 2026-12-26, on jason's Mac: `npm test`, 4,045 passed; `npx tsc --noEmit` and `npm run lint`, clean; `measure.mjs`, 50 ok, 0 over. All fifty were looked at on rows 300px and 860px wide, light and dark. The local Supabase stack on that Mac belongs to another project, so the database and browser tests run on the PR's CI only.

34i, 2026-12-25, in a cloud container against the local stack (the CI run and its `e2e-videos` are on the PR): `npx vitest run src/app/api/comments/route.db.test.ts --no-file-parallelism`, 11 passed (the new test failed, 1 of 11, with the server change stashed); `npx playwright test e2e/shop.e2e.ts e2e/leaderboard-graph.e2e.ts e2e/shell.e2e.ts`, 18 passed at phone and computer size (the menu check failed at computer size with the layer fix stashed); `npm test`, 4,044 passed; `npm run test:sql`, PASS, 1,069; lint and tsc clean. The migration's payment, in a rolled-back `psql` transaction on the local database with an account named `jasonex64` holding 10: `balance 10000009, unseen 0`.

34h, 2026-12-25, in a cloud container against the local stack (the CI run and its `e2e-videos` are on the PR):
- `npm test`: 4,023 passed. `npm run lint`, `npx tsc --noEmit`: clean. `npm run test:sql`: PASS (it first failed on "nothing is free" when the rule was widened to every frame; the rule now frees the founder's alone).
- `npx vitest run src/dabloons/shop.plor-app.db.test.ts src/app/api/shop/routes.db.test.ts --no-file-parallelism`: passed.
- `npx playwright test e2e/shop.e2e.ts e2e/shell.e2e.ts`: 15 passed, at phone and computer size.
- My own renders of the catalog, the preview and Me with the frame worn were looked at on a computer and a phone size. On a phone the brush is cut at the screen's edge (answer 23).
- Not tried: the migration's insert against a database that has the `jasonex64` account (the local stack has none, so it writes no row there).

34g, 2026-12-25, in a cloud container against the local stack (the CI run and its `e2e-videos` are on the PR):
- `npx vitest run src/app/frame-art.test.ts src/app/colors.test.ts`: passed.
- `npx playwright test e2e/shop.e2e.ts e2e/shell.e2e.ts e2e/headings-invites.e2e.ts e2e/bio.e2e.ts`: passed at phone and computer size. The new no-shift check first failed on Ticket (its points' box, not their digits) and on a 13px sideways scroll at 390px, which is why the cut is on the columns.
- My own renders of the shop, the preview, the catalog and the Shop tab under the pointer were looked at on a computer and a phone size.

34e, 2026-12-25, in a cloud container against the local stack:
- `npx vitest run src/dabloons/rotation.test.ts src/app/frame-art.test.ts src/app/colors.test.ts`: passed (the rolls over 20,000 slots within a point and a half of the odds).
- `npx vitest run --no-file-parallelism src/dabloons/shop.plor-app.db.test.ts src/app/api/shop/routes.db.test.ts`: 8 passed, as `plor_app`.
- `npx playwright test e2e/shop.e2e.ts`: 5 passed, phone and computer size; the contrast test reads all 125 frames in Paper and Night.
- `node docs/research/mocks/34e/measure.mjs F1 F2 F3 F4 F5 F6 F7`: `over 20px: 0`.
- `npm test`: 90 files, 3903 passed; `npx tsc --noEmit` and `npm run lint`: clean.
- The whole e2e suite and its videos: the PR's CI (`e2e-videos`).

34d, 2026-12-24, in a cloud container against the local stack:
- `npx vitest run src/dabloons src/app/api/shop`: `shop.plor-app.db.test.ts` buys and wears as `plor_app` itself: the price off the balance, three refusals that change nothing, two purchases at once with dabloons for one, wearing what isn't bought, and the frame on every board and profile for a friend and a group member.
- `npx supabase test db`: 48 files, 910 tests, PASS (`frame_shop.test.sql`: `plor_app` can't change or delete a purchase; `plor_app_role.test.sql`: its two new grants and `profile.frame`).
- `npx vitest run src/app/colors.test.ts`: 3322 passed, each frame's words, chips and avatar on its fill in every theme.
- `npx playwright test shop dabloons`: 14 passed, phone and computer size: buying in two presses, wearing, taking off, the counter, all 8 frames on the friends and group boards, today's and the week's, and a profile, no sideways scroll, and the words' contrast over the drawn textures, read from the picture.
- The whole e2e suite and its videos: PR #365's CI (`e2e-videos`).

34c, 2026-12-24, in a cloud container against the local stack:
- `npx vitest run src/dabloons src/friends src/app/api/dabloons`: 5 files, 35 passed. Each rule was taken out in turn (three players, a score above 0, points from the day a member joined, the week's end, shared places, the launch week, settling first, friends made later) and a weekly test failed each time.
- `npx playwright test dabloons`: 9 passed, phone and computer size.
- The whole e2e suite and its videos: PR #364's CI (`e2e-videos`).

34b, 2026-12-24, in a cloud container against the local stack:
- `npx vitest run src/dabloons src/app/api/dabloons --no-file-parallelism`: 10 passed (days 1 to 8 and a miss, one started game, the launch day, all three and two games, acknowledging, two connections at once, the routes).
- `npx supabase test db`: 47 files, 900 tests, PASS (`dabloons.test.sql`; `private_schema.test.sql` holds every private table shut to the Data API roles).
- `npx playwright test dabloons streak`: 10 passed, `dabloons.e2e.ts` at phone and computer size, with and without reduced motion.
- `npm test`: 80 files, 3456 passed; `npx tsc --noEmit` and `npx eslint src e2e`: clean.
- The whole e2e suite and its videos: PR #363's CI (`e2e-videos`).

34a, https://claude.ai/artifact/9aLsPNDhMeS5m4kSGbc7Ah (private): `node docs/research/mocks/34a/check.mjs <folder>`, 2026-12-24: every line "ok", exit 0.

## Review
34o, 2026-12-26, the `reviewer` agent on the diff: nothing blocking. It drew the frame with the app's `frame.module.css` on rows from 260 to 1,100px wide: no drawing cut partway, none over another, no sideways scroll. The contrast on the real pages is the PR's CI's.

34n, 2026-12-26, the `reviewer` agent on the diff: nothing blocking. It re-ran `export.py` (176 frames, `frames.ts` the same), `npm test`, tsc and lint, and found no count or order of frames that the new ones upset. Fixed: the measuring step could not be run again from the repo (`flat_i.py` and `flat_j.py` now write their own previews, N1 and N2).

34i, 2026-12-25, the `reviewer` agent on the diff. Blocking, all fixed: a framed comment's menu was painted under the next framed comment, so Delete could not be pressed (a framed row with its menu open, or under the pointer or keyboard, is raised; a browser test presses Delete); a count in the millions broke onto two lines in its pill (kept on one line, checked at 320px); removing the table dropped the graph's long description (kept for screen readers, and the Source diff says what a sighted player lost); stale words about the table in DESIGN.md and `race.tsx`, and evidence the PR did not yet hold. It found the migration safe on an empty database and against the live code, and no way a frame shows to someone who cannot see its comment. Not blocking, in ROADMAP under "For M34".

34h, 2026-12-25, the `reviewer` agent on the diff. Blocking, both fixed: the catalog's note said any frame can turn up in the daily five, over a fold that never does (reworded); the PR's words were the mock's (rewritten, with what the migration changes). It found no way for another player to get or wear the frame, ran the migration's insert in a rolled-back transaction with a `jasonex64` profile (one row at 0), and re-ran the unit, SQL, database and browser tests green. Not blocking, in ROADMAP under "For M34": the row is read back after the merge; one weak test; two wordings here.


34e, the `reviewer` agent, 2026-12-25, on `8a5ba66`: no way found to buy a frame outside today's shop, buy twice, pay the wrong price or wear one not owned; the day boundary and the rolls hold. Three blocking findings, all fixed. (1) Me's header kept the frame last chosen in the collection after a purchase in the shop changed it: stats read again now win (`src/app/me.tsx`). (2) What a drawing names (Dragon's and Cat's crayon cut-outs, the paper frames' shadow) was repeated in every row, and a copy in a page left by a link, kept but hidden, took the name from the visible rows: the names are lifted out of the pieces and put on the page once a frame (`export.py`, `src/app/frame.tsx`; `frame-art.test.ts` and the e2e hold it). (3) Many drawings stick out past their row's sides, 56px at most, and scrolled a phone sideways: `measure.mjs` now measures the sides too (`sides.json`), and each row keeps room for all but 12px of it; the e2e checks Me on a phone with all 100 and the widest worn. Also fixed: a row that could stay without its art after its page was hidden mid-load, and two wrong answer numbers in `tunables.ts`. Four smaller findings are in ROADMAP's "Next revision".

34d, the `reviewer` agent, 2026-12-25, on `b646098c`: no way found to spend or wear something not paid for. Two blocking findings, both fixed. (1) Frost's icicles had lost their fill, as a texture and a shade shared a name: each has its own, and `src/app/frame-art.test.ts` fails if two share one. (2) No test saw a frame on today's board: now `src/app/api/leaderboard/today/route.db.test.ts` and `e2e/shop.e2e.ts`. Also fixed, as buying can't be undone: a double tap counted as both presses. The rest are in ROADMAP's "Next revision".

34c, the `reviewer` agent, 2026-12-24, on `84ce13a1`: nothing blocking; no way to be paid twice or against the rules. Six smaller findings are in ROADMAP's "Next revision".

34b, the `reviewer` agent, 2026-12-24, on `125152f`: no wrong payout, double payment or security hole; two blocking findings, both fixed. (1) Nothing tested that the pop-up waits under a game or in a tab out of view: now `e2e/dabloons.e2e.ts`, "a payment waits while…", which fails with either guard removed. (2) PR #363's description was still 34a's. Of the rest, a payment was marked seen as its pop-up appeared, so one cut short was lost: fixed, as the same test shows. Left, in ROADMAP's "Next revision": a run that times out with no clock bar, and the last total kept per browser.

34g, 2026-12-25, the `reviewer` agent on the diff. Blocking, both fixed: Ticket's barcode lay over its points once its own padding was gone (the barcode is taken out of the drawing, `flat_a.py`); the preview scrolled sideways for frames with wide side pieces (its samples are on a stage that cuts them, and the e2e opens Ocean wave's). Fixed with them: two needless exports, the catalog's price read without "dabloons", an undefined radius variable. The rest is under ROADMAP's "For M34".
