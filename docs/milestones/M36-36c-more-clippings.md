# M36 36c — More clippings, and lines for late players

**Status:** built, in one PR. No migration. Waits on the human's word to merge.

Part of [M36](M36-planted-live-game.md); the game it changes is [36b](M36-36b-match.md).

## Goal
A group can play eight full matches in one room without seeing a clipping twice, and a late player's sentence isn't the same line every time.

## Who uses it / what breaks without it
- Used by: friends playing Planted more than twice in an evening.
- Breaks without it: with 24 clippings, and every match shuffling them afresh, a second match in a room usually repeats a story; every late sentence reads "Nobody mentioned the WORD at all."

## The human's words (2026-12-25)
- "how many snippets of existing stuff do we have? and lets say someone doesnt write a sentence are the "fill in for me " auto generated or is that also from a bank/"
- To Claude's offer of "a lot more clippings and a small bank of fill-in lines so it's less samey": "yes please (tell me how much data it uses per story/clipping)"

## What changes
1. **96 clippings** (72 new, written by Claude), in `src/live/planted/content.ts`. New ones are added at the end: a running match keeps each clipping by its place in the list.
2. **Twelve lines for late players** in the same file: eight with a place for the player's words, four for a clean player. The server picks one by the match's seed (`fill`), so a match still replays exactly. Each holds the words as given, whatever kind of word they are, and passes the sentence rules at every round. They still pay their writer nothing (36b).
3. **A room remembers what it has read.** A match keeps the clippings it has shown (`used` in its state), and Start hands the room's earlier ones to the new match (`shown`, also written in its start move, so it replays), which begins with the others. When they run out, all come round again. No new column: it is read from the room's own matches.
4. `fallback` leaves `src/live/planted/rules.ts`: the page loads that file, and the lines stay on the server with the clippings.

## What a clipping costs
- About 470 bytes of text each (the longest 569); all 96 are 45 KB in the server's code, about 18 KB compressed. None of it is in the database or sent to a page up front.
- A match stores a number per clipping, not its text. A page is sent only the clipping being read, about half a kilobyte, with the rest of the match's state each time it asks.

## Source
36b's rules and its ticket; no outside source. Not built: the admin page 36c first named (nobody but Claude adds clippings yet).

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 96 | clippings | Claude's: eight 8-player matches without a repeat (12 each) |
| 8 and 4 | lines for a late player, with and without a word | Claude's guess |

## Acceptance criteria
- [x] Every clipping has its three gaps once, in order, and reads whole without the third; no headline twice.
- [x] Every late-player line passes the sentence rules with every word of the bank, a typed word of 14 letters, and the two longest words together in the last round.
- [x] A match with nobody playing still ends at every size, and replays from its seed.
- [x] Eight 8-player matches handed each other's clippings show all 96 once each; in a real room, Play again starts with clippings the first match didn't show.

## Removes
`fallback` from `src/live/planted/rules.ts` and its test (replaced by `fill` in `content.ts` and its test).

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| M36: "36c, clippings and words: [...] with an admin page to add them" | clippings and lines only; no new words | nobody uses an admin page yet, a clipping is one entry in a file; 90 words are 11 rounds of 8 players without a repeat |

## Evidence
- `npx vitest run src/live/planted/match.test.ts src/live/planted/rules.test.ts`: 32 passed. `npx vitest run src/live/planted.plor-app.db.test.ts src/live/matches.plor-app.db.test.ts --no-file-parallelism`: 31 passed. `npx tsc --noEmit`, `npm run lint`: clean.

## Review
The `reviewer` agent (Sonnet, a fresh context), 2026-12-25. It read all 72 clippings and found none unfit, and no client file that loads `content.ts`.
- Blocking findings and how each was fixed:
  1. The goal was false: every match shuffled all the clippings afresh, so a room's second match repeated one of the first's about 83% of the time (and Claude had told the human repeats start in the third match). A room now remembers what it has read (What changes, 3). Tested in the engine and against the database.
  2. Three lines for late players read wrongly with two words ("the word walrus and kazoo"): reworded so each takes one word or two; one is checked word for word.
- Also fixed from its notes: a line that ended in "letters" (the code word "letter" would be in it twice), a real town's name, and three small slips in clippings; a test that the lines vary with the seed.
- Deferred to ROADMAP "Next revision": a typed word that is also in a line ("sign", "note") is in that sentence twice; two late players in one clipping can get the same line.
