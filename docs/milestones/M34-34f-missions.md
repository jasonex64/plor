# M34 34f: Weekly missions

**Status:** in review: built, merging on the human's "Merge when checks pass" (2026-12-25, #386)

## Goal
A signed-in player has three missions a week to do in live games, sees how far each is on a Missions tab, and is paid dabloons for each one done.

## Who uses it / what breaks without it
- Used by: every signed-in player who plays a live game.
- Breaks without it: a live game gives a signed-in player nothing that lasts but a number on their profile, and nothing says how today's games pay.

## The human's words
2026-12-25: "live games shouldnt pay dabloons on its own, it should be coded as like while logged in u have missions to play live games weekly, so implement a missions tab that earns dabloons somewhere on the site that has rotating weekly missions (daily missions are just plyaing the daily games so self explanatory, though u could have that infomration displayed as well)"

This replaces M34's "Pay for live games [...] with a daily cap". Live games paid nothing before, so nothing is removed.

## The missions
Three a week, one of each kind, the same for every player. Each kind takes its own in turn, so none comes two weeks running and the same three come back after 12 weeks.

| Kind | Pays | In turn |
|---|---|---|
| Play | 30 | Finish 2 live games; finish live games on 2 days |
| A game | 40 | Finish a game of Biggest Fan; a game of Planted; one of each live game |
| A stretch | 50 | Finish a live game with a friend; come 1st or 2nd; finish one with 5 or more players; win one |

## Answers
Claude's calls, for the human to change:
1. **The three kinds and the nine missions above.** *Not taken:* missions that need several wins, as games should be "ideally not too punishing" (the human, 2026-12-24).
2. **30, 40 and 50, so 120 a week at most.** The daily games pay about 350 a week, so missions add about a third. *Not taken:* a bonus for all three.
3. **The same missions for everyone,** so friends can do them in one room. *Not taken:* each player's own, as the shop does.
4. **A match counts when it reaches its end with the player signed in and still in the room,** as their profile's count has it. A room played as a guest counts for nobody. A friend is one by the end of that week.
5. **A week runs Monday to Sunday, Pacific time,** as the boards' does. A mission done late on Sunday is still paid in the week after; one asked for later than that isn't, as with the boards' weekly pay.
6. **The launch week counts whole:** matches finished since Monday 2026-12-21 count if this is live before 2027-01-04.
7. **Where it is:** a tab in the left bar after Live, as the human wants the shop there too (2026-12-25: "also create a shop tab in the left taskbar with the other stuff (wtih a hover anmiation as well)"). A phone's bar has five already, so there it is a button on the Live tab and a choice beside the shop.
8. **Today's games are shown with what they pay,** below the missions. They pay as before.

**Known limit:** a player can fill a room with guests on their own devices and win. Dabloons can't be traded or bought, and a week pays 120 at most, so it gains only their own frames.

## Source
- The human's words above; `docs/milestones/M34-dabloons.md` (the ledger, the pop-up); `docs/milestones/M33-33f-friends-in-live.md` (`private.live_result`: who a match counts for).
- `docs/DECISIONS.md`: Points ledger (append-only, unique, a balance is a sum); Log 2026-10-22, weeks run Monday to Sunday.
- `docs/SOURCES.md`, WCAG 2.2: 1.4.1 (not colour alone), 2.3.3 (motion), 4.1.3 (the pop-up is a status message).

## Database change
`20261225193000_dabloon_missions.sql` replaces two checks on `private.dabloon_ledger`, so a payment may have the reason `mission_<name>`, dated a Monday. It adds no table or column, changes no row and no right, and the site that is live now works the same with it.

## Acceptance criteria
- [x] 1. A week has one mission of each kind, none two weeks running, the same three only after 12 weeks. → `src/dabloons/missions.test.ts`
- [x] 2. Each mission is done by the matches it names and by no others. → the same
- [x] 3. A mission pays once, this week's and last week's, never an older week's or one before the launch, nor for someone else's match. → `src/dabloons/missions.db.test.ts`, as `plor_app`
- [x] 4. A match counts in the week of the site's day it ended on. → the same
- [x] 5. The database refuses a mission paid twice in a week, one not dated a Monday and one without a name. → `supabase/tests/dabloons.test.sql`
- [x] 6. The Live tab leads to the missions, which fill as matches end, and what is done is paid in one pop-up. → `e2e/missions.e2e.ts`, `e2e/dabloons.e2e.ts`, phone and computer
- [x] 7. The tab is in the sidebar with its own hover, no page is wider than its screen at 320px, and a guest's cookie opens nothing. → `e2e/shell.e2e.ts`, `e2e/alive.e2e.ts`, `src/app/api/guest-cookie.test.ts`

## Out of scope
Daily missions of their own; missions a player picks or swaps; missions in the daily games; a count on the tab.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 3 a week | missions | Claude's call, answer 1 |
| 30, 40, 50 | what each kind pays | answer 2 |
| 2 games, 2 days, 1st or 2nd | the missions that count | answer 1 |
| 5 players | a full room | answer 1: Biggest Fan starts at 3, Planted at 4, both hold 8 |
| 4 s, 10 coins | the pop-up | the weekly boards' (`M34-dabloons.md`, Numbers) |
| 16px | the coin in a chip | by eye, beside the chip's 12px text |

## Plan
1. The rules and the week's turn → verify: `missions.test.ts`.
2. Paying, and what the page reads → verify: `missions.db.test.ts`, `npm run test:sql`.
3. The page, the tab, the pop-up → verify: the e2e files above, and the screens looked at.

## Removes
The shop's "Shop" heading, as the strip says it on a phone and the page's name, now "Shop" and not "Me" (the human, 2026-12-25), on a computer. `GAMES` and `Game` of the live games moved from `src/live/games.ts` to `src/live/game-ids.ts`, so reading them doesn't load the games' rules.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| M34, Out of scope: live games pay with a daily cap | They pay nothing; missions do | The human's words above |
| M34 34b: a payment's reason is one of four | Or `mission_` and a name | One row a mission, and a new mission needs no migration |

## Evidence
Run on 2026-12-25 on a local stack, with `main` (#381) merged in.
- `npm test`: 4065 passed. `npm run test:sql`: 52 files, 1002 tests, `Result: PASS`. `npx vitest run src/dabloons`: 41 passed. `npm run lint` and `npx tsc --noEmit`: clean.
- `npx playwright test missions dabloons shell alive headings-invites shop`: 38 passed, those tagged `@visual` at phone and computer size.
- Looked at: Missions, its pop-up, Live and the shop at 320, 390 and 1280 px, light and dark.
- Not tried on a real phone.

## Review
The `reviewer` agent, 2026-12-25. Blocking: the shop had no name on a computer once its heading went; it is now "Shop" (`e2e/headings-invites.e2e.ts`). Fixed as well: a friend made after a week counted for it; two weeks paid at once came newest first; the phone's bar marked no tab on `/missions`. Recorded: a change to the list changes which missions a week has (DECISIONS.md), and the page can say Done just before the payment (ROADMAP.md, "For M34"). The fixes came after the review and were tested, not reviewed again.
