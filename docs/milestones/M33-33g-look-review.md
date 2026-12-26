# M33 33g — Biggest Fan, after GPT's review of its look

**Status:** done, merged on the human's "yes go ahead and merge" (2026-12-26)

## Goal
Make Biggest Fan's hand, played cards and reveal easy to read on a phone, and fill a computer's screen, without changing its look or its rules.

## Who uses it / what breaks without it
- Used by: everyone in a Biggest Fan room.
- Breaks without it: nothing stops working, except the arrows of the lobby's settings, which were solid black squares. On a phone eight of nine held cards were read sideways, and a reveal with eight players was eight thin faded lines.

## Source
- The human, 2026-12-26: "use GPT to review the biggest fan room as well (you did all the drawing so all we need is gpts opinion) and then since there's no real characters its just the scribbles which u could do anyway and then get the review/fixes on there as well".
- GPT's opinion of the room's 14 screens at 1280 x 720 and 390 x 844, 2026-12-26. Keep: the crayon and paper, the coloured cards, the ring of seats, the simple forms, the real lists. Change, in its order: the phone's hand; who played a card and who wrote it; the reveal; the scale on a computer; the Stack's black board; quieter doodles in play.
- `docs/research/mocks/33a/favorites-scribble.html` for everything this ticket doesn't name.

## The changes
- **The hand.** Where a fan's cards would hide each other's words, as on a phone, the hand is two rows of upright cards, each with its category, answer and writer. A raised card is drawn 1.4 times as large with its whole category. Tapping, sliding along the cards and flinging one up to play it work as before. A computer keeps the fan.
- **Who played it, who wrote it.** The tag over a card is paper with its player's crayon round it, so a filled colour is always the writer's. A full table on a phone now has room for the writer's name, not only a picture. The empty place of whoever is on turn is a solid line in their crayon.
- **The reveal.** On a phone the cards keep their two columns and their size. Ranks are larger. The cards that lost stay readable, and the winner's is ringed in its player's crayon under the crown.
- **The way in.** The page that makes a room, and a room's page before joining, open with the name large, one line on the game, and four example cards.
- **A computer's screen.** Writing, picking, a round's objective and the swap are larger from 900 x 700px.
- **The Stack.** The board is paper with dashed places, and what each length pays is written "+7" in ink.
- **The table's doodles** are at half strength while cards are played.
- **The settings' arrows.** `--chevron` was set in the kit's style sheet, which a live room doesn't load. It is in `globals.css` now.

## Acceptance criteria
- [ ] A whole match plays at phone and desktop size with the new hand (`e2e/live-match.e2e.ts`, CI).
- [x] A hand of 1 to 9 cards on a 390 and a 360px phone: every card whole, on no other, and found by a finger (`match-layout.test.ts`).
- [x] No seat or card on another at 3 to 8 players, at both sizes (`match-layout.test.ts`).
- [x] The drop-down's arrow is in the sheet every page loads (`dropdown-slots.test.ts`).
- [x] 14 screens looked at with eight players at 1280 x 720 and 390 x 844, none scrolling sideways.
- [x] `npm run lint`, `npx tsc --noEmit` and `npm test` pass.

## Out of scope
- Rules, scores, clocks, the server and the database.
- The Stack's reveal, whose dark board GPT would keep for the scores.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| Sizes in `match-layout.ts`, `match-hand.tsx`, `landing.tsx` and `live.module.css` that cite this ticket | The hand's rows, a card's sizes, the way in, the larger screens | Set by eye on the screens above, for GPT's points; the human judges them in this PR |
| 11px | The smallest an answer is written | `src/app/live/match-parts.tsx`, `SMALLEST` |

## Plan
1. The hand's rows, with their sums tested → verify: `npx vitest run src/app/live`, and every card pressed at 390 and 360px.
2. The cards, the reveal, the way in, the Stack → verify: screenshots at both sizes, before and after.
3. The arrow → verify: `dropdown-slots.test.ts`, seen failing first.

## Removes
The sideways writing on held cards (`.spine`), the black board's light-on-dark styles, `stripAt` (now `cardAt`), and `--chevron` from the kit's sheet.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| GPT: two rows of four | Two rows, five and four at nine cards | A hand starts at nine |
| GPT: a full-size preview of a tapped card | The card itself grows 1.4 times in place | Nothing covers the table, and a slide still reads card after card |
| GPT: the player's portrait and name above the card | They were there; the tag lost its fill | Two filled colours read as one |
| GPT: an arrow on the Stack's board | "most liked" and "least" at the ends of its line, as before | It says the direction in words |

## Evidence
- `npx vitest run src/app/live src/app/dropdown-slots.test.ts`: all pass; the drop-down's test failed on `--chevron` before the move.
- Every card of a nine-card hand pressed at 390 x 844 and 360 x 640: each raised itself and no other. A tap on the top of a raised card put it down again, in both rows.
- Screenshots on a preview page fed by the real engine, which is not in the repo.
- CI's first run failed the whole match at phone size: a long answer ("Chocolate chip cookies!!") was cut off on a played card 58px tall, whose two lines had room for one. A card needs 59px for that way of writing now, the places are a little nearer the hand so they have it, and an answer still too long takes its category's line, as on a shorter card. The browser test now reads the hand's cards too.
- The browser test's own check, run on seven steps for four players with the longest answers: nothing wrong at 390 x 844 and 1280 x 720. At 375 x 667 and 360 x 640 it finds seats touching and long answers cut off, as it did before this ticket (screens with a cut answer: 40 of 56 before, 30 now).
- The whole match: CI, on the PR.

## Review
- Blocking findings and how each was fixed: 
  - A tap on the top of a raised card in the second row went to the card behind it. `raisedAt` (`match-layout.ts`) now gives it to the raised card, tested, and pressed on a page at 390 x 844, 375 x 667 and 360 x 640.
  - In a low window a raised card's long category and long answer could run into each other. It now grows to 80px before it is enlarged; looked at in the same three sizes.
  - Not blocking, fixed too: the layout test's phone scenes have the heights measured with the new hand, 505 and 682px.
- Deferred to ROADMAP "Next revision": on a phone of 360 x 640 with eight players, a played card still has only its writer's picture; from five held cards to four the two rows become a fan, and the table moves; the arrow keys' Up and Down do nothing in the two rows.
