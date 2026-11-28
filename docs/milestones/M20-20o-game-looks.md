# M20 20o — the two game looks, built into the games

**Status:** planned (drafted 2026-11-28; waits on the human's "Approve 20o" and on the three things under "Waits on the human")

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

## Waits on the human
1. **This reverses two recorded decisions, and a decision change is the human's to make.** DECISIONS.md, 2026-11-10: "The games go plain" (the human: "go plain for both"), and 2026-10-28: one font, Baloo 2, "with no exception". The looks need a hand-written font each on the game's own screens: Caveat Brush for Fragments, Gochi Hand for Offbeat, as in the mocks, on the question, the score and the drawn labels only; everything read at length and every control stays Baloo 2. Proposed entry: "A game's own screens have their own look and may have one font of their own for display text, committed in `src/app/fonts/` with its OFL licence and loaded with `next/font/local`; the 2026-11-10 'games go plain' entry is superseded."
2. **Two rows in SOURCES.md** for those fonts' Google Fonts pages (a source is added only on the human's OK).
3. **The album's steps.** "About 100 points" is the human's (answer 126); 175 and 250 are the mock's guesses. Nothing else gives them. Proposed: keep 100, 175, 250 in `tunables.ts` and look at real runs once the clock game has a week of play.

## Assumptions
- Both games show "Plor is being rebuilt. Back soon." on plor.app (M23 23f-1, read in the handoff, *unverified* on plor.app), so merging the sub-tickets one at a time shows no player a half-dressed game. If the games reopen first, 20o-1 to 20o-3 are held and merged together.
- Offbeat means the clock game (`src/app/clock-game.tsx`). The seven-question Offbeat (`offbeat.tsx`) is being removed by M23's PR #329 and gets no look.
- "Build both now" (answer 137) is done by keeping this ticket's Offbeat edits to new files and to `clock-game.module.css` and the class names in `clock-game.tsx`, merging `main` in before each PR; the game's logic, routes and tests' meaning are M23's and are not changed here. A conflict is resolved in M23's favour and the look re-applied.
- A theme is light or dark by its `color-scheme`; the look reads that, not the theme's name.
- An answer's "kind" for its sticker is the tier the server already returns with an accepted answer (*unverified*: read in 20o-2's first step; if it is not returned, stop and ask rather than add to M23's route).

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

1. **20o-0, the ground** (needs "Waits on the human" 1 and 2): the DECISIONS entry and SOURCES rows; the two font files and licences; a `data-look` wrapper that sets a look's light or dark variables → verify: `npm run build` offline passes; a test finds no font request to another host; lint passes with no hex colour outside the looks' own art files.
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

## Evidence

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "For M20":
