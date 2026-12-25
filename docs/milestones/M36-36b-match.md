# M36 36b — Planted in real rooms

**Status:** built, in one PR with one migration (`20261225140000_planted.sql`: one column, removes nothing). The human gave the word to build (2026-12-25, quoted in [M36](M36-planted-live-game.md)), then left the choices and the merge to Claude overnight: "Yeah, just merge whatever. I'll just come back and I'll review everything in the morning. You can do whatever you want, including merging." Waits on the human: playing it with friends, and the open points under "For the human".

Part of [M36](M36-planted-live-game.md), whose "The match" and "Scoring" are the rules and whose mock (`docs/research/mocks/36a/`) is the look. This file says how they run on the rooms of [M33 33b](M33-33b-rooms.md) and the match plumbing of [33c](M33-33c-match.md).

## Goal
Four to eight friends pick Planted on the Live tab, make a room, and play a whole match on their own phones.

## Who uses it / what breaks without it
- Used by: a group of friends in a live room, signed in or not.
- Breaks without it: the game exists only as a mock against scripted players, and the human can't get the feedback they asked for ("I'm going to have to get real feedback from other people").

## One room, one game
- A room is made for one game and keeps it: `private.live_room.game`, `favorites` or `planted`. The Live tab has a tile for each, and a tile's page makes that game's room. A code joins whichever game the room is.
- A finished match is kept for the accounts in it as Biggest Fan's is (`live_result`, game `planted`; M33 33f), so it counts in a profile's Live games.
- A match is a row in `live_match` and its moves rows in `live_move`, as Biggest Fan's are: no new table. Which engine plays a match is read from its state (`src/live/games.ts`); the room's game says which one Start opens.
- A Planted room's address is `/live/planted/<CODE>`, so someone opening a friend's link gets the join form in Planted's look. `/live/<CODE>` opens it too, with the crayon join form: the server says which game a room is only to someone seated in it.
- The lobby, chat, seats, host, removal, return and watching are 33b's and 33c's rules unchanged. Planted needs 4 players to start (M36, "The match", 1).

## How it runs
1. **The rules are one pure function** (`src/live/planted/`): a match and a move in, the next match out, all chance from the match's seed, as Biggest Fan's (33c, "How it runs", 1). Unit tests replay a match from its seed and moves.
2. **Nobody clicks to move on** (M36, the human on bottlenecks). Every step has a deadline. A step ends early when everyone here has made its move. The review of each sentence is a step with a length worked out from its beats, and plays by itself on every page from the step's start time.
3. **Steps:** give (round 2 only, 20 s) → write → for each clipping: guess, then one review step a sentence → the board → the next round → the end.
4. **Out of time,** the server plays for whoever hasn't: one of a giver's three offers by chance, the sentence "Nobody mentioned the <word> at all." (it scores nothing: M36, Assumptions), and an unmarked sentence counts as fooled. The clock a player sees ends 2 s before the server's, and the page then sends what is picked, typed or marked so far (`src/app/live/planted/play.ts`, `moveOf`).
5. **Nonsense calls are sent as they are made,** so everyone sees who is calling; other marks stay on the page until Lock in or the clock.
6. **The host's settings:** the two clocks, writing (45, 60, 75, 90, 120 s) and guessing a sentence (15, 20, 25, 35, 45 s), in `live_room.settings` as Biggest Fan's are.
7. **Every number of the game is in `src/config/tunables.ts`** under one heading, and every clipping and word in `src/live/planted/content.ts` (24 clippings; three banks of words by value), so feedback changes one place.

## Moves
`give` (which of three, or a typed word), `write` (which words, the text), `guess` (marks by writer; `lock`), `kudos` (a writer, or none; only while a clipping is being read), and the host's `end`. A move for a step that has closed changes nothing.

## What players write
A sentence and a typed word are checked at the door (`src/live/read.ts`) against the bad-word list (`src/game/ldnoobw-en.ts`), as names and categories are: `sentence_not_allowed`, `word_not_allowed`. Length, one sentence, the code word as given or with one ending, and a typed word's 3 to 14 letters are the engine's rules (`src/live/planted/rules.ts`), checked on the page first so the player reads why.

## What a page is never told
- Another player's code word or offers, who is clean, or which words a writer chose, before that sentence's review.
- What another reader tapped, or who they gave kudos to, before the review; kudos until the end.
- Who gave you a typed word is shown (the human: "they'll know u typed it").
- A watcher gets what the clipping's own group gets: the sentences and the public nonsense calls.

`src/live/planted/match.test.ts` ("never another player's words, who is clean, or a mark, before the review") checks every step's view for every seat.

## The screens
The mock's, on real data (`src/app/live/planted/`): the make-a-room page with how to play; the lobby with the code, its link and the host's two clocks; give; write; guess, one clipping at a time, with the kudos button beside each sentence; the review; the board between rounds; the end, with the two most-fooling sentences and Best writer. Chat is 33b's, in this look. Reduced motion stops the sway and the stamps' travel.

## The look
- A cutting mat, clippings, typewriter strips and a ransom-letter title, at the mock's own sizes and colours (`planted.module.css`, exempt from the kit's type scale as the crayon screens are, `src/app/font-sizes.test.ts`).
- Five fonts, the mock's: Abril Fatface, Anton, Bitter, Permanent Marker, Special Elite, as Latin files in `src/app/fonts/` with their licences (SOURCES.md; DECISIONS.md, 2026-12-25).
- Eight desk tools with eyes are the players' pictures (the mock had six; a room seats eight), one per seat colour.
- The crayon paper (`Paper`) moved from `/live`'s layout into the crayon pages, so Planted's pages aren't drawn inside it: its element styles had overridden Planted's buttons and fields.

## Security changes
What the human was told before the word to build (M36, "Security changes proposed"): new private tables, the server running the game, the bad-word list on sentences and typed words. Built with less:
1. **One new column,** `private.live_room.game` (text, `favorites` by default, a check on the two names). `plor_app` may insert it and not change it. No new table, grant, policy, route, cookie or key.
2. **The server runs the game** through the routes 33c added (`/api/live/start`, `/move`, `/settings`, `/lobby`), counted as before.
3. **Sentences and typed words are kept with the room** and deleted with it; the privacy page's "Live rooms" item names them.

## Source
- M36's rules and its mock (`docs/research/mocks/36a/index.html`, `rules.js`); M33 33b and 33c for the rooms and the match plumbing.
- `docs/DECISIONS.md`: Real-time transport, Row-level security in `private`, App database role; the log's Live rooms and Favorites match rows.
- `docs/SOURCES.md`: Google Fonts rows for the five fonts.

## Numbers
M36's table, plus:

| Value | Used for | Origin |
|---|---|---|
| 8 s | the board between rounds | Claude's guess |
| 2 s | grace | 33c's |
| 800, 420, 230, 620, 950, 1,500, 1,700, 1,900 ms; 6 s for the tally | a review's beats | the mock's pauses (`PAUSE`), which the human played; the tally is held longer since nobody presses Next |
| 250 ms | how often a page reads its clock | Claude's: four readings a second, so a second never shows late by more than that |
| 24 | clippings | Claude's, enough for 2 full 8-player matches without a repeat; 36c adds more |

## Acceptance criteria
- [x] The same seed and moves give the same groups, words and scores.
- [x] At every size from 4 to 8 a match ends, with nobody pressing anything.
- [x] No view holds another player's code word, the clean player, or a guess before its review.
- [x] When a clock runs out the server gives, writes or guesses for whoever hasn't.
- [x] Four browsers play a whole match on a running server at phone and desktop size, then a second one that nobody touches.
- [x] A Biggest Fan room is unchanged: its tests pass untouched but for `makeRoom`'s new argument.
- [ ] The human has played it with friends.

## For the human
- **8 browsers** (M36's criterion) is covered by the engine's tests at every size; the browser test uses 4, the smallest match, to keep CI's time down.
- **The typed word pays 4 to the player who uses it** (your reading, confirmed). The giver gets nothing for typing.
- **Clippings:** 24, written by Claude. More, and an admin page for them, are 36c.
- **Names:** "Planted" is still a working name.

## Out of scope
36c (more clippings and words, an admin page); the Invite friends button in Planted's lobby (M33 33f's is in the crayon lobby; an invite's link opens a Planted room all the same); dabloons for playing.

## Plan
1. Engine → verify: `npx vitest run src/live/planted`.
2. Migration and the room's game → verify: `npm run test:db -- planted.plor-app matches.plor-app rooms.plor-app`, `npx supabase test db`.
3. Screens → verify: `npx tsc --noEmit`, `npm run lint`, `npm test`.
4. A match in browsers → verify: `npx playwright test e2e/planted.e2e.ts`.

## Removes
`LIVE_MIN_PLAYERS` from the `too_few_players` message (the count is the game's now; the lobby says it). `Paper` from `src/app/live/layout.tsx` (moved into the crayon pages). Nothing else.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| M36: new private tables for clippings, sentences and guesses | one column; a match is a `live_match` row, its moves `live_move` rows | 33c's tables already hold any game's state and log; fewer grants to get wrong |
| M36: "behind the lobby's choice of game" | the game is chosen on the Live tab, before the room is made | a room's look is its game's from the first screen, and a lobby can't change game under seated players |
| M36: 8 browsers finish a match | 4 in the browser test; 4 to 8 in the engine's tests | CI time; the rules don't change with the page count |
| The mock: Next buttons | none; the clock and "everyone is in" move the room | the human's bottleneck question, and Claude's answer they accepted |
| The mock: six desk tools | eight | a room seats eight |
| The mock: a typed word's giver is shown by name | the same | "they'll know u typed it" |
| 33b: guests play | the browser test signs its four players in | Cloudflare's bot check can't run in the test's browsers at this count; guests are let in by the same code path 33b's own e2e covers |

## Evidence
- **Engine:** `npx vitest run src/live/planted/ src/app/live/planted src/live/read.test.ts`: 63 passed (rules 17, match 14, the page's decisions 7, the door 25).
- **Database:** `npm run test:db` for `planted.plor-app`, `matches.plor-app`, `rooms.plor-app`, `friends.plor-app` and `src/app/api/live`: 61 passed. `npx supabase test db`: 963 pass.
- **Whole suite:** `npm test`: 4,471 passed in 94 files. `npm run lint`, `npx tsc --noEmit`: clean.
- **Browsers:** `npx playwright test e2e/planted.e2e.ts`: 2 passed (chromium 1280 × 720, phone 390 × 844), a played match and a hands-off one each. `e2e/shell.e2e.ts`: 10 passed, with the Live tab's new section. In the cloud container `e2e/live-rooms.e2e.ts` can't pass (its guests need Cloudflare, blocked there); CI runs it.
- **Videos:** the PR's CI run, artifact `e2e-videos`.

## Review
The `reviewer` agent (Sonnet, a fresh context), 2026-12-25, on b2ec4257. It found no way for a seat or a watcher to learn a secret early.
- Blocking findings and how each was fixed:
  1. The every-size test ran past vitest's 5 s on one CI machine: it has 60 s now.
  2. A sentence the server wrote for a late player scored like any other, against "a player who is late scores nothing for that step": it pays its writer nothing now, wins no rival bonus and isn't featured; its readers still score for catching it. Tests changed to say so.
  3. A reader's marks could be sent under other spellings of a writer's id ("012", " 12"), each stored as its own mark, so one request could make a match's saved state very large, and a tap under one crashed: a mark's key must be the id as the server writes it. Tested.
  4. Kudos could be given or moved during a review, after the answer was shown: only while a clipping is being read now (M36, "The match", 6). Tested.
  5. This ticket said a late giver's first offer is given; the code gives one of the three by chance, which stays. The sentence is fixed.
  6. Two numbers without their origin: a review's first pause is the mock's 800 ms now (was 600), and the page's 250 ms clock reading has its row in Numbers.
- Deferred to ROADMAP "Next revision": "gently" for "gentle" is refused though the message says -ly is fine (the mock's rule too); a word in single quotes or with a curly apostrophe isn't matched; a kudos tapped as the step closes is dropped without a word; the secrecy test doesn't check that one sentence's review hides the next sentence's marks; `use-planted.ts` repeats `use-match.ts`'s `ASK_AFTER_MS`.
