# M23 23i — Speed Dial: shorter runs, and three fixes to its screens

**Status:** built 2026-12-26, in one PR with one migration; waits on the human's word to merge.

## Goal
A run ends sooner because an answer adds half the time it did; the answer box never keeps the last answer; long lists fit their bands; the result lines up.

## Who uses it / what breaks without it
- Used by: every Speed Dial player, signed in or a guest.
- Breaks without it: a fast player's run goes on for five to ten minutes; an answer typed quickly is joined to the one before it and refused; past about 10 answers in one tier they spill out of the band; the result's tier labels stand at a different place on every line.

## Source
- The human, 2026-12-26: "theres a bug where sometimes ur previous answer lingers if u type too fast and press enter. also the display is wonky if u get a lot of ansewers for a cateogry like it doesnt fit in the little box thing. and for the results screen lets have everythign line up properly like this just looks lazy and unorganzied".
- The human, 2026-12-26: "180 seconds is fine but the reward for answers needs to decrease so that runs dont take too long". It replaces the 3, 5 and 8 seconds of answer 10 and the 1 second of answer 31 in `M23-offbeat-on-a-clock.md`.

## Assumptions
1. "The reward for answers" is the time an answer adds, not its points: the goal given is the length of a run. Points stay 10, 25 and 50.
2. How much less was not said. Half of every number, the least included, is Claude's pick.
3. The result's answers are grouped by tier and in the alphabet's order, as the play screen's bands list them.

## Acceptance criteria
- [x] An answer adds 1.5, 2.5 or 4 seconds, 5% less each time, never under 0.5 (`supabase/tests/clock_run.test.sql`).
- [x] Enter empties the box at once; what is typed next is left alone; answers are sent in order; when one fails to send, it and those behind it are named and the next Enter sends them (`e2e/clock.e2e.ts`, "typing on while an answer is being sent").
- [x] 23 answers in two tiers stay inside their bands, and on the result every name stands in a shared column and every tier label at one edge and one width (`e2e/clock.e2e.ts`, "many answers fit their bands"), at 390 and 1280 wide.
- [ ] A guest's run in the browser, which needs Cloudflare's bot check: CI.

## Out of scope
- The clock's 3 minutes at Start ("180 seconds is fine"), the points, and Fragments.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 1.5, 2.5, 4 s | What a common, uncommon, rare answer adds | Half of 3, 5, 8 s: Claude's pick (assumption 2) |
| 0.5 s | The least an answer adds | Half of 1 s: Claude's pick |
| 92px | A tier label's width on the result | Fits "Uncommon", the longest |
| 480px, 720px | The card's width for three and four columns of names | Judgement: a column is about 125px or more |

What it does to a run, worked out from the rules (not from real play), for a player whose answers are four common, one uncommon and one rare in every six:

| An answer every | Before | After | Halving 3, 5, 8 but keeping the 1 s least |
|---|---|---|---|
| 1.5 s | 10 min 43 s | 4 min 56 s | 9 min 20 s |
| 2 s | 7 min 9 s | 4 min 23 s | 6 min 13 s |
| 3 s | 5 min 22 s | 3 min 56 s | 4 min 40 s |
| 4 s | 4 min 46 s | 3 min 45 s | 4 min 9 s |
| 6 s | 4 min 17 s | 3 min 34 s | 3 min 44 s |

So the least time is what keeps a fast player's run going, and it is halved too. Scores fall with the shorter runs, and a day played on both sides of the merge mixes the two.

## Plan
1. The browser tests → verify: both fail on the old build.
2. The screens and the migration → verify: the tests above, `npm run migrations -- check`, `npm run test:sql`.

## Removes
The result's one-answer-a-line list and its styles (`.given`, `.missed`), replaced by `ByTier`. The migration removes nothing: `private.clock_added_ms` is replaced in place, and two checks on `added_ms` are loosened from 1,000 to 500.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| "the reward for answers needs to decrease" | Every time number halved | The amount is Claude's pick, to be told to the human |

The causes: the box was emptied only once the server had answered, and only if nothing had been typed meanwhile, and a second Enter in that time was ignored; the three bands shared the set's height equally (`flex: 1`), whatever each held.

## Review
- Blocking: with several answers queued, a failed send dropped those behind it without a word. They are now kept, named and sent by the next Enter; the browser test covers it.
- Fixed too: the db test's comments and its half-second margin.
- Left: text typed while Next is on its way goes with the question, as before.

## Evidence
- Before the change, on the old build, both new browser tests fail: the box still holds "dog" after Enter, and 6 of 15 common stations lie outside their band.
- `npm run lint`: 0. `npm test`: `4045 passed`. `npm run test:sql`: `Files=55, Tests=1098`, `Result: PASS`. `npm run migrations -- check`: `MIGRATIONS OK: 54 files`.
- `src/game/clock-runs.plor-app.db.test.ts`: `7 passed`.
- e2e on the local stack: `clock.e2e.ts` less its guest run, `14 passed`; `offbeat-look`, `yesterday-clock` and `player-screens`, 12 passed and 2 failed, both the guest's Speed Dial, whose Start needs Cloudflare's bot check, blocked in the cloud container. CI runs those.
- The TLA+ model of a run holds no size of a time, and no lock, trigger or route changed, so it was not rerun.
