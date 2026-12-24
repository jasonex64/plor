# M30 — The Filled kit

**Status:** done

## Goal
Plor's buttons, close buttons, fields, dropdowns and cards stop looking blocky, and controls in one part of the screen are one size.

## The human's words
2026-12-24:
- "I want like a revamp of everything. I feel like the site looks too like blocky in general." (of "buttons, close buttons, fields, drop down, soft card")
- "when you do the button redo, I want things to line up. For example, if you go to the settings tab, like the username, it says change, and display name, it says set, and like the change and set buttons are different sizes. And I feel like if it's in the same like area of the screen, I want it to be the same size, roughly."
- "keep some of the things i liked about the original site like the hover states, and etc. dont make it too convoluted the key is simplistic complexity"
- Of three looks in a mock (1 Thin lines, 2 Filled, 3 Bubbly), each in every theme: "yeah ets do filled". Filled was described to them as "No outlines except on boxes you type in; buttons are a soft fill. I write it up as M30 and build it site-wide."

This replaces their October pick for corners, "Nearly square (5px)" (`M14-14b-8-the-new-look.md`), and M20's square Close (answer 38), hairline board rows with a game's stripe (answers 34 and 56) and outlined danger chip (20n-9).

## Who uses it / what breaks without it
- Used by: every player, on every page but a game's own screens.
- Breaks without it: the site keeps the look the human has turned down, and Settings' buttons stay three widths. M27 (front page), M29 (declutter) and M31 (colour schemes) are drawn on this kit.

## Source
- The answers above and the mock (https://claude.ai/artifact/PbDHexkuoPPKq49MkheMeE, private).
- `docs/SOURCES.md`, WCAG 2.2: 1.4.3 (text 4.5:1), 1.4.11 (a field's edge 3:1), 2.5.8 (target size).
- `docs/DESIGN.md`, Rules; `docs/DECISIONS.md`, Styling.

## Acceptance criteria
- [x] 1. On the player pages a card, row, button and chip have no visible outline; a field has one; the main button keeps its 4px edge, press and lift (`e2e/look.e2e.ts`, `kit.e2e.ts`, `boards.e2e.ts`, `alive.e2e.ts`).
- [x] 2. Every button in the Settings sheet has the same width, height and left edge, on a phone and a computer (`e2e/settings-sheet.e2e.ts`).
- [x] 3. In all five themes text, muted text and danger text are at 4.5:1 or more on the new fills (`src/app/colors.test.ts`).
- [x] 4. A game's own screens look as before (`e2e/fragments-look.e2e.ts`, `offbeat-look.e2e.ts`, `tilt.e2e.ts`).
- [x] 5. The hover states stay: a tint on buttons and rows, the main button's lift (`kit.e2e.ts`, `alive.e2e.ts`).
- [x] 6. Nothing overflows or falls under contrast on any page in the look audit, phone and computer.

## Out of scope
- What the pages show (M29), new themes and the theme picker (M31), the front page's layout (M27), a game's own screens.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 20px, 12px, fully round, 6px | cards; buttons, fields and rows; chips and ×; calendar cells | the mock's Filled look, picked by the human, 2026-12-24 |
| 8% of the text, 4% under danger text | button fills | the mock; 4% because danger text on 8% is 4.35:1 in Moonlit |
| accent 14% on the surface, a chip on it the surface's own fill | the soft card | Claude's, by eye: at the old 10% it read the same as the darker page |
| accent at 68% with black | the main button's edge | the mock |
| Paper `--bg` `#f0f0ec` (was `#fafaf8`) | the page behind white cards, which have no outline now | the mock |
| 1.5px `--edge` | a field's outline | the mock; `--edge` is 3:1 on `--surface` in every theme (WCAG 1.4.11, `colors.test.ts`) |
| 18px, 16px, 10px 12px; 4px | a card's, a button's and a row's padding; the gap between rows | the mock |
| 3px padding, 2px gap; 24% of the text | the choice switch's strip; its chosen part in a dark theme | the mock; 24% is Claude's, by eye |
| 8.25rem | the button column in Settings | the mock: fits its widest label, "Sign out", and grows with the text size |
| 44px | control height | unchanged (M14 14b-10, answer 18) |

## Plan
1. Tokens in `globals.css`, the old values kept inside `[data-look]` → verify: `colors.test.ts`.
2. The kit and each module that drew its own ink outline → verify: the look audit in Paper, Moonlit and Ink, 0 failures, and the pictures looked at.
3. Settings' rows on one grid → verify: the new Settings test.
4. e2e tests that state the old look → verify: each file passes; no assertion dropped without one for the new look.

## Removes
`--shadow-button`; the kit's `.bare` and `.edge`, the board rows' stripe and its rules, the outlined danger chip; Settings' About box, danger card and five one-off button classes; the kit page's "Comment row" (now a plain row).

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| The mock: danger buttons take the hover tint | a danger edge under the pointer, the fill unchanged | danger text on the tint is 2.78 to 4.42:1 in the dark themes |
| The mock: one soft fill for the tinted card | a stronger one, 14% | the old tint looked like the page on the new Paper |
| The mock shows only the kit and Settings | the same tokens on every page, no game stripe | "build it site-wide"; M29 took the results that had one out of the feed |

## Evidence
All on the built app (`next build`, `next start`) and the local stack, 2026-12-24.
- 1, 2, 4, 5: `npx playwright test` on the 40 or so e2e files that touch a player's screen, in parts: 113 of 139, 67 of 72, 87 of 87, then 35 of 38 after the review's fixes. Of the first run's 26 failures, 16 stated the old look and pass since they were changed, 4 (`frame.e2e.ts`) were a missing browser here and pass, and 6 are guest runs, which need Cloudflare's bot check, blocked in this container; the last run's 3 are the same guest tests. CI runs them. CI's first run found the one changed test those parts had missed, `boards.e2e.ts`'s row test, which expected a clear row where a row has the card's fill; corrected, that file passes 11 of 11.
- 2: `settings-sheet.e2e.ts`, "the settings sheet's buttons are one size, in one column", phone and computer; `friend-requests.e2e.ts` for Unblock.
- 3: `npx vitest run src/app/colors.test.ts`: 152 passed.
- 6: `npm run look-audit`: "354 pictures, 0 failed", every screen at 390px and 1280px in the five themes; looked at by eye in contact sheets.
- `npm test`: 956 passed; `npx tsc --noEmit` and `npm run lint` clean.

## Review
The `reviewer` agent, 2026-12-24.
- Blocking findings and how each was fixed:
  1. Your own rank on `/streak` had only a clear edge: it is the tinted card now, and the test checks the tint.
  2. Danger text under 4.5:1 where its chip lay on another fill (the admin's days): `--fill-danger` is opaque on `--surface`.
  3. How to play lost its outline on the games' screens: its border is `--line-card` again, as is the writing box's.
  4. The games' screens had rows 4px apart and a rounder band: both are tokens now, with the old values in `[data-look]`.
  5. Numbers without an origin: added above.
  6. Unblock stood outside the Settings column: it is in it, and tested.
- After merging M31: a chip in the stronger tint on the new soft card was 4.03 to 4.40:1 in 5 of the 80 borrowed schemes (Hanok, Nautilus, Newsprint, Peach Blossom, Repose Dark), so it takes the plain card's fill there; `colors.test.ts` checks every pairing in all 85 themes.
- After merging M29 (#361): the feed holds no results, so the kit's `.edge` stripe is gone too; the streak pill lost its outline, as the avatar beside it has none; Friends today's rows, the comment rows and the reactions menu take the kit's new look.
- Deferred to ROADMAP "Next revision": under "For M30".
