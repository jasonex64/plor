# M27 — The front page, redesigned

**Status:** planned: drafted 2026-12-23 from the human's eight answers; waits on the human's "Approve 27a". Nothing is in the app.

## Goal
The signed-out front page and signed-in Today get one new look whose first job is a stranger playing in one tap, chosen by the human from three mock directions before any of it is built into the app.

## Who uses it / what breaks without it
- **Used by:** a stranger who lands on plor.app (the signed-out `/`), and every signed-in player on Today.
- **Breaks without it:** "redesign the whole front page i think its too empty and devoid of creativity" (the human, 2026-12-23). Seen on plor.app the same day, signed out, at 390 and 1280px: the word "Plor", one sentence, one Offbeat card saying "There's no puzzle today." with a countdown, two paragraphs of rules and a sign-in button. No logo character, no art, and on a day with no puzzle nothing to do.

## The human's answers (2026-12-23, quoted)
Round one, "1c 2a 3d 4c":
1. Which page is the front page? **c**: both the signed-out page and Today, "designed as one piece".
2. The page's main job? **a**: get a stranger playing in one tap; the games are the hero.
3. What fills the space? **d**: art (the peeking o as a character, the two game looks spilling onto the page) and something to touch (a small playable sample of each game on the page, no account, no daily puzzle needed).
4. How far may it go? **c**: anything, the shell included; three or four directions are mocked first and the human picks.

Round two, "part 2: 1a 2a 3a 4a":
5. How much of Today moves? **a**: nothing moves. Today keeps its layout and wears the new look.
6. What is the sample round? **a**: one fixed sample per game, the same for everyone.
7. How much of a character is the peeking o? **a**: big and present but quiet; he sits on the page.
8. How much moves? **a**: still. Art only, nothing animates.

Where two answers meet, as Claude reads them (for the human to correct):
- Answers 7 and 8: the o is drawn glancing; his eyes do not move.
- Answers 3 and 8: the sample answers what the player types (a word accepted or refused, a score) with a change of state and no animation.
- Answers 4 and 5: "anything goes" covers the look and the signed-out page's layout; Today's layout stays.

## Source
- The human's answers 1 to 8, above.
- `docs/DESIGN.md`: "Without an account" (signed-out `/` as built), "Today's games", "A game's card", "The logo", and the two game looks.
- `docs/DECISIONS.md`, 2026-11-28, "A game's own screens have their own look": the precedent for a look of its own, and the entry 27b must extend if the pick needs a display font or its own colours.
- `e2e/calm.e2e.ts` (M14 14b-10a): only what can be pressed has a shadow. The mocks keep to it.
- `docs/milestones/M20-20m-game-look-mocks.md`: how a mock round is run (private pages, sources in `docs/research/mocks/`, judged on a phone, nothing in the app).
- SOURCES.md has no entry for any drawing technique a direction uses. The mocks are pictures to choose from, not app code; a technique the pick needs gets its SOURCES entry, by the human's OK, in the ticket that builds it.

## Sub-tickets
- **27a, three mock directions** (this approval).
- **27b onward, the pick built into the app:** written from its own questions once the human has picked. Each is one PR.

## 27a, the design proposed by Claude from the answers

**The same in all three mocks:**
- Both pages, signed-out `/` and Today, at 390 × 844 and 1280 × 720, in a light and a dark theme.
- Signed out, top to bottom: the logo with the o large; the two games, each with its main button "Play without an account" in the first screen at 390px; a sample of each game; sign in. The rules paragraphs go; the sample teaches the game.
- The sample: Fragments' is the letters "cks" (the front page's own example today) with a box that accepts a word holding them; Offbeat's is one question with a box that accepts answers from a short fixed list. One fixed sample per game (answer 6), checked in the page with no network. No clock in the sample.
- A day with no puzzle still shows both games and both samples.
- Room for a third game's card: each direction is also drawn once with three games, as a third daily game is being planned.
- Today: its layout as built (the games, the place strip, the feed, the board), wearing the direction's look.
- Still: no animation, no transition (answer 8). One main button in view (DESIGN.md, "Each screen's main action").

**The three directions:**

| | Name | The idea | The o | The games |
|---|---|---|---|---|
| A | The desk | The page is a desk seen from above. The games are things lying on it, drawn in their own looks. | Peeks up over the page's bottom edge, large | Offbeat's sticker album and Fragments' squared notebook, each open at its sample |
| B | The poster | Type and colour. The word "plor" fills the top of the page, flat colour fields behind, the shell's colours pushed harder. | The o in the word, the size of a fist at 390px | Two bold panels in the games' navy and plum, the sample inside each |
| C | The shelf | Each game is a box on a shelf with its own cover art, as board games are. | Sits on the shelf beside the boxes | A box per game; the front box is open and shows its sample |

## Acceptance criteria (27a)
- [ ] Three private mock pages exist, A, B and C, their links in Evidence, their sources in `docs/research/mocks/27a/`.
- [ ] Each shows signed-out `/` and Today, at 390 and 1280px, light and dark, and the signed-out page once with three games. Check: a screenshot of each, listed in Evidence.
- [ ] In each, a word typed into Fragments' sample is accepted when it holds "cks" and refused otherwise, and Offbeat's sample accepts a listed answer and refuses another. Check: a Playwright script types one of each into each mock and exits non-zero on a wrong result.
- [ ] No mock animates: no `animation` or `transition` in its computed styles. Check: the same script.
- [ ] Nothing is in the app: `git diff --stat main` lists only files under `docs/`.
- [ ] The human has judged them on a phone and picked one, or parts of several, in their own words, quoted here.

## Out of scope
- Any change to the app (27b onward).
- Today's layout (answer 5).
- A mascot with poses or lines, and motion (answers 7 and 8).
- The third game itself; only room for its card is drawn.
- The other tabs (Friends, Groups, Me) and the games' own screens.

## Numbers
| Value | Used for | Origin (source section / person + date) |
|---|---|---|
| 390 × 844, 1280 × 720 | The mock sizes | CLAUDE.md, Testing (`@visual`) |
| "cks" | Fragments' sample | The front page's own words as built (`src/app/home.tsx`) |
| Offbeat's sample question and its answers | Offbeat's sample | A placeholder in the mocks. The real one is a number 27b must ask the human for |
| 3 | The count of directions | Answer 4 ("3 or 4"), Claude's choice of three |

## Plan
1. Write each direction as one self-contained page in `docs/research/mocks/27a/` → verify: the Playwright script (criteria 3 and 4) exits 0 for it.
2. Screenshot every state → verify: the script writes one file per state named in criterion 2 and fails if one is missing.
3. Publish the three as private pages and send the links → verify: each link opens signed in as the human.
4. `git diff --stat main` → verify: only `docs/` paths.

## Removes
Nothing: 27a adds mock sources and this ticket and changes no code.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|

## Evidence

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
