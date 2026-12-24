# M28 — Game 3: the letter-values game (safe cracking)

**Status:** planned. The human picked the points, name and look "for now" and asked to see the page (2026-12-24); a playable mock is made. Waits on approval, the security change included. No game code.

## Goal
A third daily game: every letter has a secret value, and the player opens the safe by finding a word worth the same as the day's word.

## Who uses it / what breaks without it
- Used by: every player, signed in or guest, as the third card on Today.
- Breaks without it: nothing that exists. The human asked for it: "incorporate a third daily game".

## Source
No SOURCES.md entry covers this game's rules; the human's words are its source. It follows DECISIONS.md: Hard to reverse (Puzzle content format, Run events, Points ledger, Day boundary), Game 2 (Matching and showing, What's accepted, Par scores) and Guest play. The dictionary is M16 16a's.

## The human's answers
The idea (2026-12-24):
- "Each letter is secretly assigned values between, I don't know, like you can decide the values. Let's just say hypothetically it's like 1 through 9."
- "some of the letter values are given to you by default. [...] You should at least always get like one vowel."
- "you're given like applesauce is worth like 35 points, and you just have to get a word that's the same amount of points"
- "you know how in like Sudoku you can kind of like mark certain words, be like, oh, like I think this one is worth 3, this one's worth 4"
- "every game should be like thematically a little different"

Round 1 (2026-12-24):
1. What a wrong guess says: "wrong guess shows too high or too low as well as your total".
2. How a run ends: "run ends after never".
3. How hard: "1-9 with 3 given".
4. Theme: "safe cracking".

Round 2 (2026-12-24), asked for points, name and look with a recommendation for each, and whether to build:
5. "u can go reccomended for the word cracking game for now and show what a page might look like".

**What round 2 settles (Claude's reading):** 1,000 points on the first guess, 50 less for each one after, never under 250; the name Safecracker; the night heist look with blueprint notes. "For now", so all three can still change. It does not name the build or the security change, which stay unapproved.

**What round 1 settles (Claude's reading):** unlimited guesses, and only opening the safe ends a run; each guess shows its exact total and whether that is too high or too low; values run 1 to 9 and may repeat; 3 letters are given, at least one a vowel.

Told to the human, who has not commented (so these are Claude's, to confirm with the approval): an anagram of the day's word doesn't count; guesses use Fragments' dictionary; this game takes the "game 3" place ROADMAP gave a word-guessing game, which moves back.

## The mock
A private playable page, https://claude.ai/artifact/3L73ZmSmB8teYFAg24tsaN, its source in `docs/research/mocks/m28/safecracker.html`: start, mid game and safe open, at phone and desktop size, night and day. The day is made up (applesauce is 35). Claude's additions, for the human to keep or drop:
- the dial turns to each guess's total, with the target marked in red on it;
- typing a word adds up the letters whose value is given or noted down to one number;
- the points the next guess would earn show at the top;
- a daytime version for light themes, as both other games have (M20 20o, answer 135);
- the notebook sits beside the safe on a computer, where the other games keep one 430px column.

It loads its fonts from Google; the build would commit them, as the other games' (a SOURCES.md row for Architects Daughter needs the human's OK).

## Still open
1. **The look as mocked:** what to change.
2. **Approval to build,** the security change below included.

## Hypothesis and measurement
Expected before measuring: about 2 to 4% of everyday words match a day's total by chance, and a guesser shown exact totals opens it in 4 to 6 guesses. `docs/research/m28/guess-sim.py` (700 random days a row, a bot that never slips in arithmetic, SCOWL words from an npm package and not the repo's dictionary, so rough):

| Given | Totals | Words the bot knows | Opened on the first try | Middle | 90% within |
|---|---|---|---|---|---|
| 3 | shown | 2,000 | 8% | 7 | 12 |
| 3 | shown | 500 | 7% | 7 | 14 |
| 3 | hidden | 2,000 | 7% | 9 | 32 |
| 5 | shown | 2,000 | 8% | 6 | 11 |
| 7 | shown | 2,000 | 10% | 5 | 9 |

- With 3 given the middle is 7, above the expected 4 to 6: 3 given is harder than expected, not unfair.
- Every simulated day had at least 145 everyday words that open it (middle 984), so no day is impossible.
- 10% of possible day's words have an anagram, which would be a free win.
- What it can't show: how real players do. The first week of real runs does.

## Proposed design (Claude, for approval)
### A day
- Format 1 of `game_id` `letter-values`: `format`, `game_id`, `date`, `clue` (the day's word), `values` (a to z, each 1 to 9), `given` (3 letters). The target is worked out from `clue` and `values`, never stored.
- The word: everyday (the dictionary's own mark), 8 to 10 letters, at least 6 different ones. A draw with fewer than 50 everyday words that open it is thrown away and drawn again.
- **Days never touch the repo.** The repo is public, and a day's values are its whole answer. An admin presses Draw on `/admin/puzzles`, sees the word, its total, the given letters and how many everyday words open it, then approves; the values sit behind a tap, so the human can play too. The draw is a pure function of a random seed, so tests replay it exactly. This differs from "Puzzle drafting" (files in a PR) and needs its own DECISIONS entry for this game.

### A run
- Shown: the day's word and total, the 3 given values, the player's guesses newest first with total and high or low, and the 26 letters with their notes.
- A guess is matched like a Fragments try (letters alone). Not counted, and no total shown: a text not in the dictionary, a word already guessed, the day's word, an anagram of it. Each says why.
- Notes: tap a letter, mark any of 1 to 9 as possible. They stay on the device, never reach the server and never affect points.
- The database judges each guess under the run's row lock and stores it with its total. The client never receives a value that isn't given until the safe is open; then the result shows all 26.
- Fragments' 0.5-second wait applies between guesses, enforced by the server.
- No clock and no giving up. A run open at midnight can still be finished, but scores 0 for its day, as points count only what was scored before midnight (DECISIONS.md, Points ledger).
- The overall board leaves the game out until the human sets its par from real runs, as Offbeat is now.

### Security change (needs the human's OK)
One table of guesses for players and its twin for guests (`plor_app` reads and adds, never changes or deletes, except the existing deletion of guest runs), and the functions that judge a guess, which alone read the secret values.

## Acceptance criteria
- [ ] The same seed draws the same day, and 1,000 seeds all pass the day's rules (unit test).
- [ ] A guess's total, high or low, opening, and each refusal are right, for a player and a guest (db test).
- [ ] Two guesses sent at once are judged one after the other, and a retry is not counted twice (db test).
- [ ] No response before the safe opens holds a value that wasn't given (db test on the routes' payloads).
- [ ] Points follow the approved table, and an unopened run scores 0 at midnight (unit and db tests).
- [ ] A player opens the safe, uses notes, reloads mid-run and finds guesses and notes there (e2e, `@visual`).
- [ ] The third card shows on Today and the signed-out page, and the game has its own leaderboard, feed line, share text and comments (e2e).

## Out of scope
- The live multiplayer games, and the front page's playable samples (their own threads).
- More than one safe a day; hints; saving notes across devices.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 1 to 9 | A letter's value | human, 2026-12-24, answer 3 |
| 3 given, at least 1 vowel | The start | human, 2026-12-24, answer 3 and the idea |
| No limit | Guesses | human, 2026-12-24, answer 2 |
| 8 to 10 letters, 6 different | The day's word | Claude, as simulated; for approval |
| 50 everyday words | A day's floor | Claude, a third of the lowest simulated day (145); for approval |
| 0.5 s | Wait between guesses | Fragments' (human, 2026-11-06: "0.5 seconds"); for approval here |
| 1,000, −50, floor 250 | Points | Claude's proposal, taken by the human "for now", 2026-12-24, answer 5 |

## Plan
One PR each:
1. **28a, a day:** format, draw, admin page, migration → verify: unit, SQL and db tests above.
2. **28b, a run:** the judge, routes and points → verify: db tests above.
3. **28c, the screen:** play, notes, result, the safe look in light and dark → verify: e2e at phone and desktop size.
4. **28d, everywhere else:** guests, Today, boards, feed, share, comments, Me → verify: e2e and db tests.

The game stays hidden from players until 28d is merged and a day is approved.

## Removes
Nothing in this draft: it adds a document and one measuring script.

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|

## Evidence

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
