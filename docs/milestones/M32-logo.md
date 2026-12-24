# M32 — The logo: three petals in a square, the word in Outfit

**Status:** done (approved 2026-12-24, "yeah build m32"; built in PR #360, merged on green checks and the human's "merge it", 2026-12-24, after main was merged into the branch for M31)

## Goal
Plor's logo becomes a rounded square holding three white petals, beside the word "Plor" set in Outfit, in place of the peeking o and the hand-drawn word.

## Who uses it / what breaks without it
- **Used by:** every player, on every page (the phone's top bar, the computer's sidebar, the browser tab, a phone's home screen).
- **Breaks without it:** the human, 2026-12-24, of the character in today's logo: "I kind of like the idea of him, but he looks a little derpy. Not quite personalized enough."; of the word, on a screenshot of it: "this just donest look quite right", "and the l is too tall no?", and later "also the plor font looks ood".

## The human's answers (2026-12-24, on four private sheets; sources in `docs/research/mocks/M32/`)
| # | Shown | Answer |
|---|---|---|
| 1 | Sheet 1, the peeking o redrawn four ways (bright eyes, over the rim, smirk, soft and round): https://claude.ai/artifact/SwqY8sdyUBJNZRyDruZXR2 | "can we try a different mascot entirely?" |
| 2 | Sheet 2, four new creatures as the o (cat, frog, bird, raccoon): https://claude.ai/artifact/VgZDLZgLFTGwALM6eVgpmW | "try a wordmark style logo (kinda like claude where its just a sihllouette)" |
| 3 | Sheet 3, four flat one-colour marks beside the word (dollop, plop, frog, three petals): https://claude.ai/artifact/H2MrScwCarXDBxY7jfARYQ | "we can do the petals but i think the actual icon should be like a square with that shillouette in there. also the plor font looks ood" |
| 4 | Sheet 4, the petals in a rounded square beside the word in Baloo 2, Outfit, Bricolage Grotesque and Fraunces: https://claude.ai/artifact/6NVKUyKcnU4EHebc9x4iZa | "b" (Outfit) |

So: the mark is sheet 3's D, the three petals; the icon is sheet 4's square; the word is sheet 4's B, Outfit at 700. Answer 2's "like claude" is taken for one idea only, a plain flat mark beside a word; nothing of that logo is copied.

## Settled after the sheets (2026-12-24)
| # | Asked | Answer |
|---|---|---|
| 6 | "Say \"approve M32\" and I'll build the new logo into the app." | "yeah build m32" |
| 5 | "Decide whether the old peeking o character goes away everywhere" (a card; the other option was "Keep him as a mascot") | "Gone everywhere": he leaves the logo and the app, and the front page mocks that draw him (M27, PR #351) get the petals logo and no character |

**Settled without the human, easy to change:** on the dark themes the square is the same blue with white petals, one icon everywhere. This was the agent's recommendation and the project coordinator's choice (2026-12-24: "go with your recommendation, the same blue square with white petals everywhere"), not the human's word. Sheet 4 draws the other way, a lighter square with dark petals; M20 20g's answer 131 gave the old ring a lighter blue on the dark themes.

## Source
- Sheet 4 (`docs/research/mocks/M32/4-petals-in-a-square.html`): the petal's path, the three turns, the square's corner, the petals' size in it, the word's weight and spacing.
- SOURCES.md, web.dev, maskable icons: the safe circle, a radius of 40% of the icon's width.
- `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md` and `manifest.md`, to be re-read by the session that builds.
- SOURCES.md, Google Fonts, Outfit (added with the build): the variable file and its licence, read 2026-12-24, the SIL Open Font License 1.1.

## Assumptions
1. The logo stays where it is today: the phone's top bar, the computer's sidebar, the tab icon, the apple icon and the manifest's two icons (M20 20g, answer 132). The signed-out front page and About are M27's.
2. The square is always Plor's blue, whatever colour scheme the player picked (M20 20g, answer 131; M31 adds schemes and may ask this again).
3. The word is drawn from Outfit's outlines as an SVG path in the theme's text colour, so no fifth font file is loaded on every page for four letters. A font file is the other way; it is easy to swap.
4. The word reads "Plor" with a capital P, as on every sheet.

## Acceptance criteria
- [x] The top bar and the sidebar show the square with three petals and the word, once each → `npx playwright test e2e/logo.e2e.ts`, at 390 × 844 and 1280 × 720 (`@visual`).
- [x] The square's fill is `#2457d6` and the petals' `#ffffff` in Paper and in Night → the same file.
- [x] The tab icon, the apple icon and both manifest icons answer 200 as PNGs and draw the square → the same file.
- [x] The maskable icon's petals lie inside the safe circle (40% of the width from the centre) → `npm test -- logo`.
- [x] No peeking o is drawn anywhere in `src/` (answer 5) → `grep -rn "PeekingO\|facePath" src` prints nothing.
- [x] `npm run lint`, `npx tsc --noEmit` and `npm test` exit 0.

## Out of scope
- The front page and About (M27).
- A mascot, poses or motion (answer 5: the character is gone everywhere).
- Icons for the three daily games (M29's).
- Making Plor open as its own app from a home screen (the manifest gains no `display`).

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| The petal, `M32 34C27 22 31 8 41 5C51 2 56 12 52 21C48 29 40 33 32 34Z` in a 64 box, turned 0, 120 and 240 degrees about (32, 34) | the mark | sheet 3's D; the human, 2026-12-24: "we can do the petals" |
| The square's corner, 18 of 64 (28%) | the icon | sheet 4, seen by the human before answer 4; not picked by name, easy to change |
| The petals at 62% of the square, the point (32, 33) of their drawing put on (33.5, 32.5) | the icon | sheet 4, the same |
| Outfit, weight 700, letter spacing -0.01em | the word | sheet 4's B; the human, 2026-12-24: "b" |
| The icon 1.12 times the word's font size, a gap of 0.26em | the lockup | sheet 4, the same |
| `#2457d6` in every theme, the petals `#ffffff` | the square | the blue: M20 20g, answer 130; one icon everywhere: the coordinator, 2026-12-24, not the human |
| The word's height in the sidebar and the top bar | the shell | as built today (`src/app/shell.module.css`), so the bars keep their heights |
| 40% of the icon's width | the safe circle | SOURCES.md, web.dev, maskable icons |

## Plan
1. Tests first: `e2e/logo.e2e.ts` and `src/app/logo-shape.test.ts` ask for the square, the petals and the word's path → verify: both fail on today's logo.
2. Outfit's four outlines (P, l, o, r at 700) into one path, with its SOURCES.md row and licence → verify: a unit test that the path's box is the size the lockup expects.
3. `logo-shape.ts` and `logo.tsx` draw the new mark, word and icons → verify: step 1's tests pass.
4. Five themes at 390 and 1280 → verify: screenshots looked at, the bars' heights unchanged (`npx playwright test e2e/frame.e2e.ts e2e/streak.e2e.ts`).
5. `docs/DESIGN.md`'s logo part → verify: every value cited to its file and line.
6. → verify: `npm run lint`, `npx tsc --noEmit`, `npm test`.

## Removes
The peeking o: `FULL`, `SMALL`, `ICON_SCALE`, `facePoints`, `facePath` and `Drawing` in `src/app/logo-shape.ts`; `PeekingO`, `Wordmark` and its stroke-drawn letters in `src/app/logo.tsx`; `.ring` and `.word` in `logo.module.css`; and their three unit tests (answer 5). Removed in the build's commit.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Sheet 4: on a dark page the square is `#7ea6ff` and the petals `#121212` | `#2457d6` and `#ffffff` in every theme | The coordinator's choice, not the human's ("Settled after the sheets"); easy to change |
| Sheet 4: the word is live text in Outfit, loaded from Google Fonts | One SVG path of Outfit's outlines at 700, from Google's own file | Assumption 3: no font file on every page for four letters. The path is the font's own shaping, so it should match the sheet; compared by eye only |
| Sheet 4: the icon has rounded corners at every size | The tab icon is rounded; the home-screen icon and the manifest's two are square to the edges | A phone cuts those to its own shape (web.dev, maskable icons); one picture serves "any" and "maskable", as before M32. Where "any" is shown uncut it is a square with sharp corners |
| Sheet 4: the lockup at 44px and 24px type | The square is 2.125rem tall in the sidebar and 1.7rem in the top bar | The heights the old word had, so both bars keep their heights (Numbers) |

## Evidence
- `npm test -- logo`, before the new shape existed: `Tests  3 failed (3)`; after: `Tests  3 passed (3)`.
- `npx playwright test e2e/logo.e2e.ts`, after the build (not run before it): `3 passed`, chromium and phone. It asks for the icon then the word, a square icon as tall as the logo with three petals inside it, `rgb(36, 87, 214)` and `rgb(255, 255, 255)` in Paper and in Night, the word in the body's colour, and every icon a PNG whose pixels are Plor's blue with white on part of it (added after the review; run again then, `3 passed`).
- `npx playwright test e2e/frame.e2e.ts e2e/streak.e2e.ts`: `6 passed` (the bars' places and heights; unchanged tests).
- `grep -rn "PeekingO\|facePath" src`: prints nothing.
- `npm run lint`: exit 0. `npx tsc --noEmit`: exit 0 (after a build made Next's route types). `npm test`: `Tests  930 passed (930)`.
- Looked at by the agent, from the built app on the local stack: the sidebar and the top bar in Paper and Night, and the 32px, 180px and 512px icons the app answers with. No full e2e run locally; CI runs it.
- CI on `c1d193c`: `check`, `secrets`, `db` and `e2e` (four shards) all succeeded; the run with the videos, artifact `e2e-videos`: https://github.com/jasonex64/plor/actions/runs/51556615849. The agent could not download the videos from the cloud container, so the human was sent pictures from the local run and the link.
- The local run logged one `unhandled route error` in `src/friends/leaderboard.ts` (`reading 'statuses'`), already noted in HANDOFF.md from M20; not this change's.
- The sheets, each checked by the agent at 390 and 1280 wide: no console error, no sideways scroll; sheet 4's four fonts reported loaded by the browser. *Unverified:* a real phone, Safari.

## Review
- The `reviewer` agent, fresh context, 2026-12-24. It re-derived the word's path from Google's file and got the same path, checked the baseline arithmetic and the sheet's numbers, and ran lint, the type check and the unit tests; it ran no Playwright and saw no picture.
- Blocking findings and how each was fixed: (1) the petals were placed by their meeting point, (32, 34), where the sheet places the point (32, 33), so they sat 0.62 of a unit high: `PETALS.from` now holds the sheet's point, and the test and the docs follow. (2) A comment in `shell.module.css` grew by a line and put DESIGN.md's citations below it off by one: it is two lines again. (3) "the icons draw the square" had no check: `e2e/logo.e2e.ts` now reads each icon's pixels, Plor's blue near the top and white over between 5% and 50% of it.
- Deferred to ROADMAP "Next revision": the loose word-box test, a test of a constant, HANDOFF.md's "Updated last" line ("For M32").
