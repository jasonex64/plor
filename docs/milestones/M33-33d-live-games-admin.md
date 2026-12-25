# M33 33d — Live games in the admin area

**Status:** built in one PR with one migration (#387), merged on the human's "Merge when checks pass" (2026-12-25).

Part of [M33](M33-favorites-live-game.md) ("33d, admin") and of [M36](M36-planted-live-game.md) (the admin page 36c left out).

## Goal
The admin sees and changes what the live games are played with, without a session editing code: Planted's clippings, Biggest Fan's categories, and the categories its players typed in.

## Who uses it / what breaks without it
- Used by: the human, on `/admin/live`.
- Breaks without it: a clipping is changed only by a code change and a deploy, a category not at all, and what players typed is deleted with its room a day after they leave.

## The human's words
- 2026-12-25: "can u make sure admin tab works with live games: should be able to see what the clippings are for planted, and for big fan what the categories are, what players answered for suggesting their own and i should be able to edit/change from there as well."
- 2026-12-24 (M33): "for the admin, that these categories that people play with and they write their own, there should be a way that I can look at them. And if I like it, I can add it permanently to the database."
- 2026-12-25, the card "Approve the Live games admin page and what it adds to the database?": "Yes, build all of it", whose text was "You see, add, edit and remove clippings and categories. Player-written categories get saved without names until you add or dismiss them. Only admins can change any of it."

Claude's reading: "what players answered for suggesting their own" is the categories players typed, not the answers they gave in a match, which stay in the room and go with it.

## Source
M33's rules and DECISIONS.md (guarded functions for an admin's writes, as M23 23b-2 and M39). No outside source.

## What changes
1. **Planted's clippings move to the database** (`private.planted_clipping`), the same 96 under the numbers they had, so a match being played at the switch goes on. A row's words never change: an edit retires the row and adds another. So a match keeps the story it started with, and the server remembers each row it has read and asks the database for it once (`src/live/planted/clippings.ts`).
2. **What players write is counted** as Biggest Fan's picks close (`private.live_suggestion`): the text, how many times written, how many times picked when offered. Never who, and only a player's own pick, not one the server made for someone out of time. A text that is already one of the game's categories isn't kept. Once added or dismissed the text itself stays, so that the same one doesn't wait again. What was typed in rooms before this isn't copied: their players were told it goes with the room.
3. **`/admin/live`:** Biggest Fan (written by players: Add, Reword, Dismiss; categories: add, edit, remove, find) and Planted (clippings: new, edit, remove, find). A change counts from the next match started.
4. Every change an admin makes is a row of `private.base_log` (action `live`), with the old words of a category.
5. The privacy page says what is kept.

It has no count among the admin's to-dos: eight players write up to 24 categories a match, which would bury a day without a puzzle.

## The security change (approved, the card above)
Two tables, RLS on: `plor_app` reads `planted_clipping`, and is granted nothing on `live_suggestion`. Eight functions `plor_app` may execute: seven check `private.admin` themselves (OB007), after the route has; `keep_live_suggestions` asks for no admin, since a match runs it, and can only count.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 60, 600 | the longest headline and story | Claude's: the longest of the 96 are 51 and 532 |
| 48 | the fewest categories left | 8 players x 3 lists x 2 offers, all Plor's (`src/config/tunables.ts`) |
| 12 | the fewest clippings left | 4 pairs x 3 rounds (`src/config/tunables.ts`) |
| 20 | rows a page | `POOL_PAGE_SIZE` |

## Acceptance criteria
- [x] An admin adds, edits and removes a category and a clipping, and adds, rewords or dismisses what a player wrote, on a phone and a computer.
- [x] A player who isn't an admin gets 403 from the route and OB007 from every admin function.
- [x] A Planted match tells the database's clippings, and one removed while it is played stays in it and is in no new match.
- [x] What players write is counted once a match, without a name, and is still there when the room is gone.
- [x] No removal leaves fewer than a full room needs.
- [x] Every change is logged; a refused one isn't.

## Out of scope
Planted's code words and the lines for late players stay in `src/live/planted/content.ts`.

## Removes
`PASSAGES` and `Passage` from `src/live/planted/content.ts`, and the test of them, now the table's checks and `supabase/tests/live_games_admin.test.sql`. The clippings coming round again inside a match, which can't happen with 12 or more.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| M33: "how often each was picked" | also how often each was written | a category nobody was offered twice has no other sign of being liked |
| 36c: "a running match keeps each clipping by its place in the list" | by its ID, which is the same number for the first 96 | a list that can be edited has no fixed places |

## Evidence
Run on 2026-12-25 in the cloud container, after `main` (#383, #385, #386) was merged in:
- `npx supabase db reset`: all 42 migrations apply in order to an empty database; `npm run migrations -- check`: `MIGRATIONS OK: 42 files`.
- `npx supabase test db`: `Result: PASS`; `live_games_admin.test.sql` has 23 checks (who may change what, the floors, the gaps, the log).
- `npx vitest run src/live src/app/api/admin/live --no-file-parallelism`: 10 files, 169 passed. The other tests without a database: 96 files, 4,070 passed.
- `npx playwright test live-admin admin-area`: passed, `live-admin` at phone and desktop size.
- `npx tsc --noEmit` and `npm run lint`: clean.
- Not run here: the tests that join as a guest, whose bot check is blocked in the container. CI runs them.

## Review
The `reviewer` agent (Sonnet, fresh context), 2026-12-25. It compared the 96 rows with the old list: no difference.
- **Blocking, fixed:** the migration copied the categories of rooms still here, whose players had been told they go with the room, and the human hadn't been asked. The copy is gone.
- **Fixed too:** picks the server made for someone out of time were counted; the log of an edit and a removal had no test; a failed reload was told as a failed change; Save was open on an unchanged clipping.
- **Found on the screenshots, fixed with a test that failed first:** on a phone what was wrong was told under the top bar, out of sight, and it stayed when the other game was chosen.
