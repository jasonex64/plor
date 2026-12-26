# M23 23h — Offbeat starts at 3 minutes

**Status:** built 2026-12-25, in one PR (#402) with one migration; merges once CI is green, on the human's word (2026-12-25, to "Merge the 3 minute Offbeat timer once its checks pass?": "thats fine yes").

## Goal
Offbeat's one clock starts at 3 minutes in place of 20 seconds.

## Who uses it / what breaks without it
- Used by: every Offbeat player, signed in or a guest.
- Breaks without it: a run is over in well under a minute for most players, before they have thought about three questions.

## Source
- The human, 2026-12-25: "20 seconds is too low of a timer to start off with, bro. It's gotta be like, I would say 3 minutes." It replaces the 20 seconds of answer 10 in `M23-offbeat-on-a-clock.md` ("A starting point, tuned by playing").

## Assumptions
1. "Start off with" is the run's one clock, over all three questions, not 3 minutes a question: Offbeat has no clock per question.
2. What an answer adds (3, 5 or 8 seconds, 5% less each time, never under 1) and its points stay as they are: the human named only the start.
3. Fragments keeps its 20 seconds a round.

## Acceptance criteria
- [x] A signed-in player's run and a guest's end 180 seconds after their start, plus what their answers added (`supabase/tests/clock_run.test.sql`).
- [x] The countdown's row stays put as the number goes from three digits to two to one (`e2e/controls-and-state.e2e.ts`).
- [x] A guest's run in the browser, which needs Cloudflare's bot check: CI.

## Out of scope
- How the clock looks. It reads "180 seconds left", and its tally marks fill up again at each accepted answer, as before. Both go to the redesign of the Offbeat screen.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 180 s | The clock at Start | Human, 2026-12-25, "I would say 3 minutes" |
| 1.9em | The room for the clock's number, three digits | Measured: the row doesn't move from 180 down (the e2e test above) |

What it does to a run, worked out from the rules (not from real play):

| A player who gives | 20 s start | 180 s start |
|---|---|---|
| a common answer every 6 s | 5 answers, 34 s | 39 answers, 3 min 58 s |
| a common answer every 4 s | 11 answers, 46 s | 65 answers, 4 min 24 s |
| a common answer every 3 s | 18 answers, 56 s | 98 answers, 4 min 57 s |

So scores after the change are several times those before it, and a day played on both sides of the merge mixes the two.

## Plan
1. The migration → verify: `npm run migrations -- check`, `npm run test:sql`.
2. The tests that let the clock run out → verify: the db and e2e files changed here.

## Removes
Nothing: `private.clock_start_ms` is replaced in place, with its grant.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| 3 minutes | 180,000 ms in `private.clock_start_ms` | |

A run's end is worked out at each read, so a run that ran out in the 160 seconds before the migration lands is in play again until its new end. Its player may have seen the answers they missed. Left alone: it can only happen in those minutes.

## Evidence
- `npm run lint`: 0. `npm test`: `4044 passed`. `npm run test:sql`: `Files=55, Tests=1066`, `Result: PASS`. `npm run migrations -- check`: `MIGRATIONS OK: 46 files`.
- db tests that read a run on a clock (16 files): 95 passed; 13 failed, all in the guest run's file, whose Start needs Cloudflare's bot check, blocked in the cloud container. CI runs them.
- e2e, 24 tests on the clock in five files: 22 passed; the 2 that failed are the guest's run, for the same reason.
- The TLA+ model of a run (`verify-offbeat-run`), run on TLC 1.7.4 directly as mise is not in the container: no error, 233 states. The change alters only a number the model does not hold.

## Review
- Blocking: the countdown test lacked `@visual`, so three digits were not checked at phone size. Tagged; it passes at both sizes.
- Fixed too: DESIGN.md's room for the number, and the 160 seconds above.
- Left: `docs/statecharts/a-days-game/` still draws the old seven-question Offbeat, as it did before this change.
