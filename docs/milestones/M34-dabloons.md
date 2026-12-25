# M34 — Dabloons

**Status:** approved by the human, 2026-12-24, its amounts and security change included, with the paw coin. 34a is done; 34b, earning, is merged and live (PR #363). 34c, the weekly pay, is merged and live (PR #364). 34d, the shop, is merged and live (PR #365). 34e, 125 frames, the daily shop of 5 and the collection, is built overnight on the human's word (2026-12-25: "I give you permission to just do whatever's recommended and I'll review it later"; "You can do whatever you want, including merging."); it needs no database change.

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
- **Buying** takes two presses, the second on "Buy for 750?", because it can't be undone. A frame just bought is worn at once. One frame is worn at a time.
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
- [x] A player buys one of today's five in two presses, wears it at once, and changes it and takes it off in the collection on Me, on a phone and a computer (e2e, `@visual`).
- [x] A friend and a group member see a frame of each way of drawing round the player's row and on their profile (e2e, `@visual`).
- [x] Every one of the 125 keeps the name and points at 4.5:1 or more over what it draws, in Paper and Night (e2e); the three with a fill of their own, on that fill (`src/app/colors.test.ts`).

## Out of scope
- Pay for live games: it comes with Favorites (M33), with a daily cap, from its own question.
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
| 12px | how far a drawing may reach past its row's sides before the row gives it room | Claude's call: Me's header, the tightest place, is 16px from a phone's edge |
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
34b to 34d: nothing, no code is replaced. 34e removes `src/app/frame-art.tsx` (the eight old drawings and their shared textures, `FrameDefs` in the shell), each old frame's rules in `frame.module.css`, the `common` price, and the shop's card per tier.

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
| The drawings: some frames ask for room at their sides by eye (`margin: 0 Npx`), most for none | Every row's side room is what its drawing measures past the row, less 12px (`sides.json`) | The review: a phone scrolled sideways; and the row keeps its 22px above and below |
| The drawings: Bedtime and Paper cranes tint the row 6% | No tint | Answer 13: a row keeps its theme's fill, so its words keep the theme's contrast |
| Answer 6: "every frame is in the shop all the time", common 250 | A daily five; no common tier | The human, 2026-12-25, above |

## Evidence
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

34e, the `reviewer` agent, 2026-12-25, on `8a5ba66`: no way found to buy a frame outside today's shop, buy twice, pay the wrong price or wear one not owned; the day boundary and the rolls hold. Three blocking findings, all fixed. (1) Me's header kept the frame last chosen in the collection after a purchase in the shop changed it: stats read again now win (`src/app/me.tsx`). (2) What a drawing names (Dragon's and Cat's crayon cut-outs, the paper frames' shadow) was repeated in every row, and a copy in a page left by a link, kept but hidden, took the name from the visible rows: the names are lifted out of the pieces and put on the page once a frame (`export.py`, `src/app/frame.tsx`; `frame-art.test.ts` and the e2e hold it). (3) Many drawings stick out past their row's sides, 56px at most, and scrolled a phone sideways: `measure.mjs` now measures the sides too (`sides.json`), and each row keeps room for all but 12px of it; the e2e checks Me on a phone with all 100 and the widest worn. Also fixed: a row that could stay without its art after its page was hidden mid-load, and two wrong answer numbers in `tunables.ts`. Four smaller findings are in ROADMAP's "Next revision".

34d, the `reviewer` agent, 2026-12-25, on `b646098c`: no way found to spend or wear something not paid for. Two blocking findings, both fixed. (1) Frost's icicles had lost their fill, as a texture and a shade shared a name: each has its own, and `src/app/frame-art.test.ts` fails if two share one. (2) No test saw a frame on today's board: now `src/app/api/leaderboard/today/route.db.test.ts` and `e2e/shop.e2e.ts`. Also fixed, as buying can't be undone: a double tap counted as both presses. The rest are in ROADMAP's "Next revision".

34c, the `reviewer` agent, 2026-12-24, on `84ce13a1`: nothing blocking; no way to be paid twice or against the rules. Six smaller findings are in ROADMAP's "Next revision".

34b, the `reviewer` agent, 2026-12-24, on `125152f`: no wrong payout, double payment or security hole; two blocking findings, both fixed. (1) Nothing tested that the pop-up waits under a game or in a tab out of view: now `e2e/dabloons.e2e.ts`, "a payment waits while…", which fails with either guard removed. (2) PR #363's description was still 34a's. Of the rest, a payment was marked seen as its pop-up appeared, so one cut short was lost: fixed, as the same test shows. Left, in ROADMAP's "Next revision": a run that times out with no clock bar, and the last total kept per browser.
