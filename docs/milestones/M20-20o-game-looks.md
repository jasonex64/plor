# M20 20o — the two game looks, built into the games

**Status:** done, 2026-12-01: 20o-1, 20o-2 and 20o-3 are merged (approved 2026-11-28, the human: "Approve 20o", which was asked as "Approve 20o, with a hand-written font per game and steps at 100, 175, 250 points?"; 20o-1, Fragments as the doodle, is merged, #331, 2026-11-29, merge commit `27826d4`, on nine green checks at `3db1001`, the human's "Merge when green"; 20o-2, Offbeat as the sticker album, is merged, #334, merge commit `520554f`, on nine green checks at `59b4bb0`, the human's "Merge when green"; 20o-3, the bands on Today and the front page, is merged, #336, 2026-12-01, merge commit `6d98b63`, on nine green checks at `8200324`, the human's "Merge when green", the last of 20o)

## Goal
Fragments plays as the marker doodle and Offbeat as the sticker album whose page gets fancier as the run scores, on each game's start card, play screen and result, with the band of its card on Today restyled to match.

## Who uses it / what breaks without it
- Used by: every player of either game, from the card on Today to the result.
- Breaks without it: nothing stops working. The human's brief for this session ("each game to be stylized") and their two picks (20m: "i like the marker doodle"; "I kind of like the first mock-up with the sticker album and a ballpoint ... build some sort of like escalation as you get more points") stay as private mock pages that no player sees.

## The human's answers (2026-11-28)
- 133, "Which game should get its new look first?": "Both in one go".
- 134, "How much of each game should wear its look?": "Everything about the game" (start card, play, result, and the game's card on Today).
- 135, "What should a game's look do when the player's theme changes?": "A light and a dark version (Recommended)".
- 136, "Should a player be able to turn the game looks off and play in plain Plor?": "No, the look is the game (Recommended)".
- 137, "When should the build start?" (Offbeat's clock screens are still M23's): "Build both now".
- 138, "How should the look arrive on [Today's] card?": "Restyle the band only (Recommended)".
- 139, "Should [each game's colour and emblem around the site] change to match the new looks?": "Keep them as they are (Recommended)".
- 140, "How much do you want to see before I build?" (dark versions, start and result were never drawn): "Just build it".

**What they settle:** one ticket for both games; the look covers the start card, the play screen and the result, and only the band of the game's card on Today (and on the signed-out front page, which draws the same card); each look has a light and a dark version, picked by whether the player's theme is light or dark; there is no plain option; the emblems, the games' colours, the boards, the feed and Me do not change; no more mocks, so the dark versions, the start cards and the results are the agent's judgement from the two play-screen mocks, first seen by the human in CI's videos.

## Source
- Fragments: `docs/research/mocks/20m/d-fragments-doodle.html` (mock D, the human's pick, `M20-20m-game-look-mocks.md`, criterion 6).
- Offbeat: `docs/research/mocks/20m-3/e3-fancier-page-and-stickers.html` (mock E3, answers 125 and 126, "looks fine").
- SOURCES.md: WCAG 2.2 (1.4.3 contrast, 2.3.3 animation from interactions); MDN `prefers-reduced-motion`; Google Fonts (today only Baloo 2's row: the two new fonts need rows, see below); Next.js fonts (`node_modules/next/dist/docs/`, read before the font step).
- DESIGN.md's Rules for everything the look does not own (the card, buttons, chips).
- No source covers the dark versions, the start cards or the results: answer 140 gives them to the agent's judgement.

## Waited on the human (all three approved with "Approve 20o", 2026-11-28)
1. **This reverses two recorded decisions, and a decision change is the human's to make.** DECISIONS.md, 2026-11-10: "The games go plain" (the human: "go plain for both"), and 2026-10-28: one font, Baloo 2, "with no exception". The looks need a hand-written font each on the game's own screens: Caveat Brush for Fragments, Gochi Hand for Offbeat, as in the mocks, on the question, the score and the drawn labels only; everything read at length and every control stays Baloo 2. Proposed entry: "A game's own screens have their own look and may have one font of their own for display text, committed in `src/app/fonts/` with its OFL licence and loaded with `next/font/local`; the 2026-11-10 'games go plain' entry is superseded."
2. **Two rows in SOURCES.md** for those fonts' Google Fonts pages (a source is added only on the human's OK).
3. **The album's steps.** "About 100 points" is the human's (answer 126); 175 and 250 are the mock's guesses. Nothing else gives them. Proposed: keep 100, 175, 250 in `tunables.ts` and look at real runs once the clock game has a week of play.

## Assumptions
- Both games show "Plor is being rebuilt. Back soon." on plor.app (M23 23f-1, read in the handoff, *unverified* on plor.app), so merging the sub-tickets one at a time shows no player a half-dressed game. If the games reopen first, 20o-1 to 20o-3 are held and merged together.
- Offbeat means the clock game (`src/app/clock-game.tsx`). The seven-question Offbeat (`offbeat.tsx`) is being removed by M23's PR #329 and gets no look.
- "Build both now" (answer 137) is done by keeping this ticket's Offbeat edits to new files and to `clock-game.module.css` and the class names in `clock-game.tsx`, merging `main` in before each PR; the game's logic, routes and tests' meaning are M23's and are not changed here. A conflict is resolved in M23's favour and the look re-applied.
- A theme is light or dark by its `color-scheme`; the look reads that, not the theme's name.
- An answer's "kind" for its sticker is its tier, which an accepted answer already carries on the play screen (`src/app/clock-game.tsx:269`, read 2026-11-28), so nothing is added to M23's routes.

## Acceptance criteria
- [ ] Fragments' start card, play screen and result draw as mock D in a light theme, and in a dark version in a dark theme; a Playwright `@visual` test finds the look's marker (`data-look="doodle"`) on each of the three and the display font on the round's fragment.
- [ ] Offbeat's clock start card, play screen and result draw as mock E3, light and dark (`data-look="album"`).
- [ ] The album's page changes at each step: a test drives a run past each threshold and finds `data-step` 0, 1, 2, 3 in turn; the step never goes down in a run; with Reduce motion on, the step changes with no running animation.
- [ ] Each accepted answer adds one sticker to the row above the keyboard, in the order given; a test counts them.
- [ ] No decoration covers the question, score, clock, input, last answer, count or Next: a test compares their boxes with the decorations' at 390 × 844 and 1280 × 720, at every step.
- [ ] Every text on the three screens of each game, in both versions, meets 4.5 to 1 (`e2e` contrast check, as the themes have).
- [ ] The band of each game's card on Today and on the front page carries its look; the rest of the card, the emblems, the boards, the feed and Me are pixel-for-pixel as before (the existing tests for them pass unchanged).
- [ ] The two fonts are files in `src/app/fonts/` with their licences; a build with no network passes; no font request leaves for another host (a test reads the page's requests).
- [ ] The existing game tests (`clock.e2e.ts`, Fragments' e2e files, the TLA+ rechecks `verify-fragments-run` and `verify-offbeat-run` if a change touches what they name) pass without a changed expectation.

## Out of scope
- Redrawn emblems, new site-wide game colours, the boards, the feed, Me (answer 139).
- A plain option (answer 136). Sound. New motion beyond the mocks'.
- Any change to scoring, the clock, the lists or what a run stores.
- More mocks (answer 140).

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 100 points | the album's first step | the human, 2026-11-26, answer 126: "Early, about 100 points" |
| 175, 250 points | the second and third steps | mock E3's guesses: **waits on the human** (above, 3) |
| 35px | the sticker row's band above the keyboard | mock E3 (`20m-3/e3-fancier-page-and-stickers.html`), "looks fine" |
| sticker sizes, the row holding 8 on a phone | the sticker row | mock E3 |
| every colour, stroke and size of the doodle | Fragments | mock D |
| the dark versions' colours | both games | none: the agent's judgement (answer 140), each held to 4.5 to 1 by the contrast check and listed in the Source diff |
| 4.5 to 1 | text contrast | WCAG 2.2, 1.4.3 |

## Plan
One PR per sub-ticket, each from `m20-design-rules-and-clean-up`, each with a failing check first and the `reviewer` agent before it is called done; design work by a Fable design agent, the main session reading every file it writes.

1. **20o-0, the ground, is folded into 20o-1 and 20o-2** (2026-11-28: a font and a wrapper with no screen using them would be code nothing uses; each arrives with the first screen that needs it; Caveat Brush in 20o-1, Gochi Hand in 20o-2). What it held: the DECISIONS entry and SOURCES rows; the two font files and licences; a `data-look` wrapper that sets a look's light or dark variables → verify: `npm run build` offline passes; a test finds no font request to another host; lint passes with no hex colour outside the looks' own art files.
2. **20o-1, Fragments as the doodle**: play screen, then start card and result → verify: the new `@visual` tests fail first, then pass; Fragments' existing e2e files pass unchanged; contrast check passes in both versions.
3. **20o-2, Offbeat as the album**: first read what an accepted answer returns (the sticker's kind) → verify: written down in this ticket before any code. Then the page, the sticker row, the three steps → verify: the step test and the no-overlap test fail first, then pass; `clock.e2e.ts` passes unchanged; Reduce motion test passes.
4. **20o-3, the bands on Today and the front page** → verify: a `@visual` test finds each band's look; `today-games.e2e.ts` and the front page's tests pass unchanged.
5. After each: evidence here, the Source diff (every judgement call on dark, start and result listed for the human), DESIGN.md, ROADMAP, the handoff, CI's videos sent to the human.

Hypothesis for 20o-2's one experiment (what an accepted answer returns): the clock game's answer response carries the answer's tier, because the result screen lists missed answers by tier (M23 23d-2). Disproved if the response holds only the points; then stop and ask.

## Removes
Expected: the plain styling of the three screens of each game that the looks replace, in `substrings.module.css`, `fragments` and `clock-game.module.css`; the "one font, no exception" sentence in DECISIONS.md (replaced, not left beside the new entry). Each sub-ticket's commit lists its own.

---
*Filled in at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| **20o-1.** Mock D: the main button has a 3px slanted shadow | the kit's straight 4px edge and press, in the highlighter's yellow | `buttons.e2e.ts` holds Try level with the field, and the kit's hover and press set their own shadows; the kit is not forked |
| Mock D: Score beside its number | Score over its number | `play2.e2e.ts` asserts it |
| Mock D: a list of the words played | the letters-used tracker on that slip | the real screen has no such list, and copy and logic do not change in 20o |
| Mock D: letters appear one by one as typed, the word grows, points are circled on accept | a real text field; the played word's highlighter swipe (200ms), a refused slip's shake (340ms) and red scribble (300ms) | the word box is an input; the shake plays on a round's first refusal only, as the status slip stays in the page for screen readers |
| Mock D: the emblem at the top | the game's name in Caveat Brush | emblems are out of scope (answer 139) |
| Mock D: a blob outline on ×, a filled How to play | the kit's × and How to play in the look's colours | no fork of the kit |
| Mock D: quieter writing `#5b4660` | `#543f59` | 4.5 to 1 over the pink margin line |
| Mock D: the clock line eases | it steps once a second from the time left when the round showed | the shared countdown's behaviour, unchanged |
| No source (answer 140): the dark version | dark sketchbook paper `#1f1724`, card `#2b2031`, squares `#3b2e45`, margin `#6e3346`; chalk `#f4e9f6`, quieter `#cbbcd2`, pencil `#b9b0a8`, red `#ff8a7a`, pink `#ff8fc0`; highlighter `#ffe14a` as a fill with `#2a1230` writing, sunk to `#7d5f00` (pink `#7a2f55`) behind the chalk's own writing; the band the site's plum in both | the agent's judgement, each text at 4.5 to 1 or more by the test |
| No source (answer 140): the start card | a sheet of squared paper with a strip of pink tape round the kit's card, the card one outlined slip, the name in Caveat Brush over the day, an arrow drawn toward Start | the agent's judgement |
| No source (answer 140): the result | the big score over a highlighter swipe with three rays; score lines on ruled lines; the Total ringed and tilted 4 degrees; each round's letters a chip in Caveat Brush on yellow, tilted 2 degrees | the agent's judgement |
| Not in mock D | the bonus letter ringed over pink; a star and squiggle at a round's foot; the play column 430px at most; the marker's focus ring inside the look | the agent's judgement: a yellow ring does not show on the paper; desktop reads as one notebook page |
| The ticket: "Reduce motion on" | `prefers-reduced-motion` only | the app has no setting of its own for it |
| **20o-2.** Mock E3: the question at 39px, under the clock | 30px, above the clock | `font-sizes.test.ts` holds the module to the kit's scale (30px is the mock's own short-window size); the order of the page is M23's and is not changed here |
| Mock E3: the number in an oval, "points" beside it | "265 points" inside the oval, in the hand | the text is not split: copy and markup are M23's |
| Mock E3: one tally mark a second | tally marks for a share of the time left | the shared countdown gives only the share left |
| Mock E3: a hint "Your last answer sticks here", dots beside the count | neither | both would be new copy or markup in M23's file |
| Mock E3: the main button tilted with a white border | the kit's straight button with its 4px edge, in the album's navy | no fork of the kit |
| Mock E3 and this ticket's Numbers: a 35px band for the sticker row; about 9 stickers at 430px | a 25.5px band (`src/app/album.tsx`, `ROW.band`), always 8 before they overlap | the row needs no measuring script; **for the human to see**: the band is thinner than the mock's |
| Mock E3: doodles from a seeded generator; cover layers drawn stroke by stroke | fixed hand-drawn paths; the cover layers fade in over 400ms | they are CSS masks; a step's art moves only if the step arrives while the screen is open |
| Mock E3: the emblem in the top row; a refused word struck through | neither | emblems are out of scope (answer 139); the input is a real field |
| Mock E3: foil studs on every lattice crossing | on every other crossing, and the cover art at 60% from 768px | every crossing glared on a desktop window (the agent's judgement) |
| No source (answer 140): the dark version | cover `#1c2540`; a black scrapbook page `#15161b`, card `#20222a`; white gel pen `#eef0f6`, quieter `#b9bfd0`, pale-blue pen `#a9c1ff`, coral `#ff8f85`; main button `#34446b`; stickers, foil and the band as in light, so they are the bright things on the page | the agent's judgement, each text at 4.5 to 1 or more by the test |
| No source (answer 140): the start card | a navy cover board round one page, the card without its outline, the band a label stuck on the page with a white sticker edge and "Offbeat" in Gochi Hand, three sample stickers beside the rules; always step 0 | the agent's judgement |
| No source (answer 140): the result | the points in the hand over the pen's double underline; the run's sticker row under the count; tier chips as sticker labels; the cover art, edge and foil of the step the run ended on | the agent's judgement |
| The plan: what an accepted answer returns, written here before any code | written here after: an accepted answer's tier is `ClockAnswer.tier`, on `run.answers` and on the answer's reply | the builder was told to edit no doc but DESIGN.md |
| Mock E3: the page's stack of edges, the label and every sticker cast a shadow; 20o-1's sheet of paper cast one too | flat: the pages under the album's page are a double line at its right and foot, the label and stickers have a plain edge, the doodle's sheet only its pencil line | DESIGN.md's rule, only what can be pressed is raised (M20, answers 6 and 45), which `e2e/calm.e2e.ts` holds on `/play`; **for the human to see**: the stickers look less stuck-on than in the mock |
| **20o-3.** Answer 138: "the band becomes a strip of sticker-album page or marker doodle" | the band keeps the game's navy or plum as its ground, with the look drawn on it: the album cover's cross-hatch, the name on a slip of album page underlined in pen and a sticker at each end; the paper's squares at quarter strength, the name on a slip outlined in marker over a highlighter stroke, a pink squiggle and a yellow star | `e2e/today-games.e2e.ts:275` holds the band's fill to the game's colour, and answer 139 keeps the games' colours; a paper strip would pass that check only by painting over the colour it reads. **For the human to see** |
| The ticket: the rest of the card pixel-for-pixel as before | the body, its slots, buttons and layout unchanged, but a card band has 46px clear at each end for the drawings (14px before), so a card between about 360px and 444px wide now has its band on two lines and is 25px taller | the drawings must never meet the text at any width; the width range is worked out, not measured. **For the human to see** |
| No source (answer 140): the band's text | Baloo 2, as before, not the looks' hand-written fonts | Today and the front page then ask for no look font, which the looks' tests hold; the human may revisit |
| No source (answer 140): the name slips | level, not tilted | `guest-play.e2e.ts:230` holds the name and the day on one line, which a 1 to 1.5 degree tilt broke |
| The ticket names Today's and the front page's cards | a "no puzzle today" card and the loading skeleton wear Offbeat's band too | they are the same card and already carried the emblem |
| The plan: 20o-0 as its own PR | folded into 20o-1 and 20o-2 | a font and wrapper no screen uses would be unused code |

## Evidence
**20o-1 (2026-11-28, slot 2).** Built by a design agent on Fable, read by the main session, which looked at its screenshots of play (light and dark), the start card and the dark result.
- Failing first, `npx playwright test e2e/fragments-look.e2e.ts`: 4 of 4 failed, `Locator: locator('[data-look="doodle"]').visible()  Expected: 1  Received: 0`.
- The review's blocking finding, failing first: `expect(received).toEqual(expected)` at `e2e/fragments-look.e2e.ts:115` (the empty slip's visibility, `hidden`), `1 failed, 1 passed`.
- After: `npx playwright test e2e/fragments-look.e2e.ts e2e/play2.e2e.ts`: `13 passed (3.8m)`. The builder's one run of `fragments-test-run`, `substring-days`, `guest-play`, `themes`, `today-games`, `play2`, `buttons`, `how-to-play`, `paused-note`: 54 passed, 1 failed (`paused-note`, phone, Offbeat's page, waiting for the sign-in email before any Fragments screen); `paused-note` alone again: 8 passed. No expectation in an existing test was changed.
- `npx tsc --noEmit` clean; `npm run lint` clean; `npm test`: 82 files, 1011 tests passed.
- Criteria: 1 (the look's marker on the three screens, the font on the fragment and not on a control), 5 for Fragments (free-standing drawings clear of the protected parts at both sizes), 6 for Fragments in Paper and Night, 8 (one more font request on a Fragments screen, none on Today, all to the app's own host), 9 for Fragments. **Not evidenced here:** a build with no network (CI's build is the nearest); the three other themes (the look reads `color-scheme`, not the theme); a real phone; the How to play dialog inside the look; the full e2e suite, which CI runs. The TLA+ recheck was not run: nothing it names changed.
- PR #331, merged, #331, 2026-11-29, merge commit `27826d4`, on nine green checks at `3db1001`, the human's "Merge when green", after `main` was merged into the branch (M23 23f-3a; one conflict, in DESIGN.md). Its CI e2e run, with the artifact `e2e-videos`: https://github.com/jasonex64/plor/actions/runs/46204196354. The agent sent the human the look's two videos (phone and desktop) and six phone screenshots.
**20o-2 (2026-11-29, slot 2).** Built by a design agent on Fable in the pattern of 20o-1 (`src/app/album.tsx`, `album.module.css`, `album-step.ts`), read by the main session, which looked at four of its 44 screenshots (play at step 3 in light, play at step 2 in dark, the start card on a computer, the dark result).
- Failing first: `npx vitest run src/app/album-step.test.ts`, `Test Files 1 failed (1)` (no `./album-step`); `npx playwright test e2e/offbeat-look.e2e.ts`, `4 failed`, `Locator: locator('[data-look="album"]').visible()  Expected: 1  Received: 0`.
- After: the same file, `4 passed (1.1m)`. One real run on the fixture day reaches every step: 95 points (step 0), 145 (1), 190 (2), 265 (3), the result at 3; the step is checked after every answer, after Next and after a reload; stickers are checked as the exact ordered list of tiers after each answer; overlap and contrast at each step, light and dark, at 390 × 844 and 1280 × 720. The test moves the run's `started_at` ten minutes on so the clock cannot run out under it, as `clock.e2e.ts` moves it the other way. The exact thresholds (99/100, 174/175, 249/250) are the unit test's.
- One run of `clock`, `yesterday-clock`, `guest-play`, `paused-note`, `today-games`, `how-to-play`, `buttons`, `fragments-look`, `play2`: `73 passed (7.2m)`. No expectation in an existing test was changed.
- `npx tsc --noEmit` clean; `npm run lint` clean; `npm test`: 76 files, 880 tests passed (the builder's run and the reviewer's).
- Criteria: 2, 3, 4, 5 for Offbeat (free-standing art only), 6 for Offbeat in Paper and Night, 8 (one more font request on an Offbeat screen, none to another host), 9 for the clock game. **Not evidenced here:** a build with no network; the three other themes; a real phone with its keyboard up (the sticker row sits at about 500px down the screen and may be under it); the How to play dialog inside the look; the full e2e suite, which CI runs. The TLA+ recheck was not run: nothing it names changed. `clock-game.tsx`'s changes are class names, wrappers, `data-tier` and decorations for the eye only; the reviewer read every hunk and found no logic, copy or reading-order change.
- PR #334's first CI e2e run failed one test, `e2e/calm.e2e.ts:79` (`/play at 390px`: the album's page and label cast shadows; 272 others passed). Failing first locally, with the rule added to the looks' own check (`e2e/looks.ts`, `expectUncovered`): `1 failed` (`div…leaf`, `div…band`, three `i…mini`). After the shadows were made flat lines in both looks: `npx playwright test e2e/offbeat-look.e2e.ts e2e/fragments-look.e2e.ts e2e/calm.e2e.ts`, `10 passed (2.4m)`. The flat edges were not looked at in a screenshot by the main session: CI's videos show them.
- That run's server log also holds two `unhandled route error`s, `Cannot read properties of undefined (reading 'statuses')` in `src/friends/leaderboard.ts`: not this change's file, no test failed on it, told to the human.
- PR #334, merged, #334, merge commit `520554f`, on nine green checks at `59b4bb0`, the human's "Merge when green". Its CI e2e run, with the artifact `e2e-videos`: https://github.com/jasonex64/plor/actions/runs/46213158166. The agent sent the human the look's two videos (phone and desktop).
**20o-3 (2026-11-30, slot 2).** Built by a design agent on Fable, read by the main session, which looked at two of its screenshots (the front page's cards in light at 1280px, Today on a phone in dark), both taken before the name slips were made level.
- How the band has the look without the card having it: each look's colours are now declared for `.look, .band`, and the theme-slot overrides stay on `.look` alone; the new test holds the card, the band and the card's children to the page's own values for 14 slots, in both schemes.
- Failing first: `npx playwright test e2e/look-bands.e2e.ts`, `4 failed`, `locator('[data-look-band]')  Expected: 1  Received: 0`.
- After: the same file, 4 passed. One run of `today-games`, `today`, `calm`, `themes`, `fragments-look`, `offbeat-look`, `clock`, `play2`, `guest-play`: 64 passed, 1 failed (`guest-play.e2e.ts:230`, the tilted slips, a real failure, fixed by removing the tilt); then `look-bands`, `guest-play`, `today-games`, `calm`: 29 passed. After that fix, the main session's run of `today`, `themes`, `fragments-look`, `offbeat-look`, `clock`, `play2`, `look-bands`: `44 passed (5.3m)`. No expectation in an existing test was changed (two comments were).
- `npx tsc --noEmit` clean; `npm run lint` clean; `npm test`: 76 files, 880 tests passed.
- Criterion 7: the band's look on Today and the front page, light and dark; the existing tests for the cards, emblems and the rest pass unchanged. **Not evidenced here:** a pixel comparison of the card's body (the slots and the existing tests stand in for it); the three other themes; cards between 360px and 444px wide; larger text sizes; a real phone; `calc()` inside the container condition in browsers other than Chromium; the full e2e suite, which CI runs.
- PR #336, merged, #336, 2026-12-01, merge commit `6d98b63`, on nine green checks at `8200324`, the human's "Merge when green". Its CI e2e run, with the artifact `e2e-videos`: https://github.com/jasonex64/plor/actions/runs/46592807324. The agent sent the human the bands' videos (phone and desktop).

## Review
- **20o-1** (`reviewer`, fresh context, Sonnet, 2026-11-28). Blocking, one: the empty refused-try slip was `visibility: hidden`, so some screen readers would not read the reason when it arrived (M14 14b-21). Fixed with a failing check first: the slip is undrawn while empty but stays in the page. Nothing else blocking: no change to logic, copy, routes or timing; the clock game sees no change from the shared countdown and frame; the new checks can fail.
- **20o-3** (`reviewer`, fresh context, Sonnet, 2026-11-30). Blocking in the code or checks: none. To ROADMAP "For M20": the band's stickers and `.band > *` set `margin` at the same weight, so which wins rests on the stylesheets' order; no test pins the band's two-line width; the card's body is held by its slots and the existing tests, not by a pixel comparison.
- **20o-2** (`reviewer`, fresh context, Sonnet, 2026-11-29). Blocking in the code or checks: none. Blocking for "done": the ticket, ROADMAP and handoff were not yet written, which this commit does. To ROADMAP "For M20": two white hex values in `clock-game.module.css` belong in the album's own module; the sticker row's placing numbers in `album.tsx` cite the mock as a whole, not each value; the same limits of the overlap and contrast checks as 20o-1.
- Deferred to ROADMAP "For M20" (20o-1): the overlap check sees only free-standing drawings, not ornaments drawn as pseudo-elements; light and dark are checked in Paper and Night only; hover, focus and disabled colours are not contrast-checked; `<mark>` round the played word may be read as "highlight".
