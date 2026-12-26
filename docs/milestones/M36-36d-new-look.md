# M36 36d — Planted: new characters and a new layout

**Status:** done, merged on the human's "yes go ahead and merge" (2026-12-26)

## Goal
Planted's players become drawn characters, and every screen is laid out around the newspaper.

## Who uses it / what breaks without it
- Used by: everyone in a Planted room, and whoever sees its tile on the Live tab.
- Breaks without it: nothing stops working. The players were small line drawings in a corner, a desktop was half empty, and a phone needed much scrolling between reading and acting.

## Source
- The human, 2026-12-26: "let's redo for planted, like the little images of like the scissor, the glue, like the profile. We can redo that and then maybe see what ChatGPT says about the general look of the room. Maybe you can do some better like design of the actual layout of the screen. I think the style is kind of fine", with a picture of a rubber hose coffee cup for "the type of look that might be good for the newspaper people".
- The human, 2026-12-26, to the mock (`docs/research/mocks/36d/index.html`): "ok looks food for now"; then "build it".
- GPT's opinion of 36b's screens, 2026-12-26: keep the mat, the newspaper and the ransom title; the desktop is half empty, nothing is the clear focus, the players feel absent, the phone is too tall, the colours compete. Its first change: "Rebuild the desktop around a large newspaper and a separate working area beside it."
- `docs/research/mocks/36a/index.html` for everything the new mock doesn't draw. The rules are 36b's, unchanged.

## The art
Eight characters, one a seat: scissors, glue, mug, pencil, tape, ink, stapler, notepad. Eight props: scissors, glue pot, pencil, lens, typewriter, stamp, clock, star. Drawn by GPT's image tool, cut from their sheets and saved as WebP in `public/planted/` (SOURCES.md). `look.tsx`'s `TOOLS` and `PROPS` hold each file's own size, and the square of it that is the face.

## Acceptance criteria
- [x] A whole match, then one nobody touches, plays at phone and desktop size with the new screens, and no page is wider than its window (`e2e/planted.e2e.ts`, CI).
- [x] The lobby, the page that makes a room, and every step (give, write in each round, guess, watch, review, board, end) were looked at with eight players at 1280 x 720 and 390 x 844, none scrolling sideways.
- [x] No class in `planted.module.css` is unused, and none is missing.
- [x] `npm run lint`, `npx tsc --noEmit` and `npm test` pass.

## Out of scope
- Rules, scores, clocks, the server and the database.
- New poses. Each character has one.
- Biggest Fan's room, which gets its own review and PR.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| Sizes in `planted.module.css` | The layout | `docs/research/mocks/36d/index.html`, else 36a's mock |
| Picture sizes and face squares | `TOOLS`, `PROPS` | The files themselves |
| 860px | Where the phone's layout starts | `docs/research/mocks/36d/index.html` |

## Plan
1. Cut the pictures and add them → verify: they load on every screen.
2. Rebuild the pieces (`look.tsx`), the screens and the style sheet → verify: types, lint, screenshots of every step at both sizes.
3. Change the browser test's button names → verify: CI.

## Removes
The line-drawn tools and their dot shading, tally marks, the scores in the header, the lobby's settings note and hero, and every style they used.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| GPT: a strip of players across the top | Along the bottom on a desktop, under the bar on a phone | In the mock the human liked, they stand on the desk's edge |
| GPT: a drawer that expands when typing on a phone | The sentence is typed in the story, with the words and Paste it in at the foot | The sentence is read where it will stand, and nothing covers it |
| GPT: paper texture | None | "I think the style is kind of fine" |
| The mock draws four screens | The other steps follow the same desk | It left them out |

## Evidence
- Screenshots: every step on a preview page fed by the real engine (`startMatch`, `move`, `viewFor`), which is not in the repo. `main.scrollWidth - main.clientWidth` was 0 on all of them.
- The whole match: CI, on the PR.

## Review
The `reviewer` agent, in a fresh context, on `origin/main...HEAD` (2026-12-26).
- Blocking findings and how each was fixed: the staff's "+n" added up a sentence's points a second time, with no test. It is now the difference of `shownScores` with and without the sentence (`play.ts`), which `play.test.ts` covers.
- Fixed as well: the rival bonus and "one player is clean" are said on a phone too; a writer at work is said to screen readers; the front page's picture of all eight is hidden from them; "Remove?" stands in the panel, first on a phone; the panel is never too narrow for the bot check; the sentence's outline is thicker while typed in.
- Deferred to ROADMAP "Next revision": on a phone a player still at work shows only by the missing tick.
