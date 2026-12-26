# M21 — Faster e2e

**Status:** 21d, in pull request #404: waits on the human's word to merge. Done before it, 2026-12-24 UTC: the Next.js 16.4.5 upgrade (#235), 21a, the built app (#238), and 21c, four CI machines (#350). 21b, the sign-in shortcut, is not built (answer 18).

## Goal
Make the e2e check, which every pull request waits on, take far less time, in three measured steps: run the tests on a built app, give the tests that don't test sign-in a quicker signed-in player, then split the suite across several CI machines (four, answer 15).

## Who uses it / what breaks without it
- Used by: every session and the human, on every pull request and every merge to `main`.
- Breaks without it: each pull request waits about 25 minutes for e2e (19 to 30 minutes over the last 30 runs, none queued: it is the run itself, 2026-11-16). Local e2e runs on `next dev`, which players never get: two tests fail only on a built app (below), so the dev server can hide real faults.

## Source
- **Playwright** (SOURCES.md, Playwright): `https://playwright.dev/docs/test-webserver` (the `webServer` option, its `command`, `url`, `reuseExistingServer`, `timeout`).
- **Playwright sharding** (to add to SOURCES.md, the human's "Yes, add and read them", 2026-11-16): `https://playwright.dev/docs/test-sharding`, read 2026-11-16. Followed: `--shard=x/y`; without `fullyParallel`, "entire test files are assigned to shards"; uneven files can leave a shard with "significantly more tests"; the GitHub Actions example's `strategy` with `fail-fast: false` and a matrix.
- **Playwright authentication** (to add, same answer): `https://playwright.dev/docs/auth`, read 2026-11-16. Followed: a signed-in browser context from saved state (`browser.newContext({ storageState })`, one per role or player in a test); the warning that a state file "may contain sensitive cookies" and is never committed; state written under the project's output folder, "automatically cleaned up before every test run".
- **Next.js deploying** (SOURCES.md, Next.js; the bundled `node_modules/next/dist/docs/01-app/01-getting-started/17-deploying.md`, "Node.js server"): `npm run build` then `npm run start`, which "supports all Next.js features".
- **Supabase auth admin API** (added to SOURCES.md, the human's "Yes, add them (Recommended)", 2026-11-16): `https://supabase.com/docs/reference/javascript/admin-api` ("Any method under the `supabase.auth.admin` namespace requires a `secret` key"; "should be called on a trusted server. Never expose your `secret` key in the browser"), `auth-admin-createuser`, `auth-admin-generatelink`, `auth-verifyotp`, read 2026-11-16. Gap: these pages don't document `generateLink`'s or `verifyOtp`'s return values, so 21b must confirm them from the installed `@supabase/supabase-js` types before building on them.

## Answers (the human, 2026-11-16)
Asked in two rounds after a measuring run (PR #237, below).

Round 1
1. Scope: "All three, in order (Recommended)": the built app, then the sign-in shortcut, then splitting across machines, each its own sub-ticket and pull request, measured before the next.
2. The two tests that fail only on the built app: "Investigate first, in this ticket (Recommended)": a real bug gets a failing test first and then the fix; a wrong test is fixed as its own change.
3. Local runs: "Both use the built app (Recommended)": one way to run e2e, locally and on CI.
4. `main`'s full run after each merge: "Keep it (Recommended)".

Round 2
5. The sign-in shortcut: "Made directly with the auth admin key": tests create players and their sessions with the local stack's admin key, skipping the app's sign-in code. A security change (CLAUDE.md, Security): a DECISIONS.md entry, local stack only.
6. Machines: "2".
7. Next.js: "Yes, merge the upgrade first (Recommended)": Dependabot's pull request to Next.js 16.4.5 goes before this ticket, after its checks and release notes are read and what it changes is told to the human. Today local e2e can't start: `next dev` 16.4.2 stops at a security-upgrade notice whenever Playwright starts it.
8. Sources: "Yes, add and read them (Recommended)".

Approval
9. "Approve, start with the upgrade (Recommended)".
10. Supabase's auth admin API pages in SOURCES.md: "Yes, add them (Recommended)".
11. How long the test runner waits for the build and start: "3 minutes".

During 21a (2026-11-16): the full suite on a built app, locally, failed `guest-play.e2e.ts:58` once in three: a guest's Start pressed before Cloudflare's bot-check script had loaded showed "The check isn't working on our side right now". A real fault the dev server hid (its slow page was never pressed before the script arrived); players on plor.app could meet it.
12. How Start behaves instead: "Start waits for the check (Recommended)": an early press waits for the script, and the error shows only if it fails to load.
13. Where the fix goes: "In 21a, before it merges (Recommended)", a test that reproduces it first.
14. How long Start waits: "10 seconds" (the same as the server's Siteverify wait, `SITEVERIFY_TIMEOUT_MS`).

21c (2026-12-23, Pacific; the human asked why "testing and deploying shit for this project takes so long", "make sure we're doing it like in an efficient way", then "as long as the process speeds up idc")
15. *Claude's call, told to the human.* Four machines, not answer 6's two: the suite grew from 196 tests to 285, and standard GitHub runners cost a public repository nothing. Two would be one line to go back to.
16. *Claude's call, told to the human.* 21c before 21b: it saves the most and changes no test and no secret handling.
17. *Claude's call, told to the human.* No full local e2e run before a PR: run the tests of what changed, and CI runs the whole suite.
18. *Claude's call, told to the human.* 21b is skipped for now: split over four machines it would save about a minute a run (an estimate from PR #237's sign-in times, not measured), for a change to most of the 52 e2e files and tests holding the local stack's admin key.

21d (2026-12-25; the human: "focus on how adding new stuff, doing all the checks can also be optimized as well. Let's try to shoot for like at least a 20% increase in efficiency")
19. *Claude's call, told to the human.* Six machines, evened out by time: eight would be about a minute quicker on a quiet day, but each machine costs about 2.5 minutes of setup, and with many pull requests open the wait is for a free machine.
20. *Claude's call, told to the human.* `check` and `db` run once per commit, as e2e does (answer of 2026-11-06, "Yes, once per commit"), and a newer push to a pull request stops the runs it replaces. The secret scan still runs on every push and pull request.

## What was measured (PR #237, 2026-11-16, closed unmerged)
The whole suite twice at once on CI, once on `next dev` and once on `next build` + `next start`, with every sign-in timed as steps (`signInAndPick`, `e2e/players.ts`).

| | Dev server | Built app |
|---|---|---|
| Time in tests (sum) | 24.3 min | 13.2 min, plus about 1.4 min to build and start |
| Sign-ins | 208, 5.4 min, 1.6 s each | 210, 3.1 min, 0.9 s each |
| Of which, waiting for the emailed code | 0.29 s each | 0.12 s each |
| Of which, picking the username | 0.55 s each | 0.38 s each |
| Retried tests' time | 0.1 min | 0.2 min |
| Failed | none (1 flaky: `feel.e2e.ts:52`) | `boards.e2e.ts:223`, `play.e2e.ts:232` (1 flaky: `feel.e2e.ts:52`) |

## Plan
Each sub-ticket is its own pull request from `m21-faster-e2e`, merged before the next starts; each records the CI e2e job's time, from `gh run view <id> --json jobs` (the test step's start and end), in Evidence.

**Before 21a: Next.js 16.4.5** (answer 7; Dependabot's pull request, not this branch). Read its release notes and checks, tell the human what it changes on plor.app, merge on green and their word.
→ verify: `npx playwright test e2e/admin-area.e2e.ts` starts its server locally (it can't today).

**21a, the built app.**
1. Find why `boards.e2e.ts:223` and `play.e2e.ts:232` fail on a built app (answer 2). Hypothesis: a timing or caching difference the dev server hides; disproved if the app's own behaviour differs from what the test expects on a built app in a browser by hand.
   → verify: each one either has an app fix with a test that failed first, or a test fix in its own commit; both pass on a built app.
2. Playwright's `webServer` runs `npm run build && npm run start` everywhere, on the slot's port (answer 3), with the build's time allowed for by `timeout`.
   → verify: a local targeted run and CI's run both log `next build` and `next start`; CI's e2e passes.
3. Removes the ROADMAP Next revision item "Run e2e on a production build" and the `npm run dev` web server.

**21b, the sign-in shortcut** (answer 5; not built, answer 18).
1. A DECISIONS.md entry, the human's first: tests may hold the local stack's secret key, read at run time from `npx supabase status -o env`, never written to a file, never printed (masked on CI), refused unless the database is the local stack's.
2. A helper that makes a confirmed player with `auth.admin.createUser`, gets a session for them, saves the username, and returns a signed-in browser context (Playwright's `storageState`). How the session is made (`generateLink` then `verifyOtp`, or another documented way) is confirmed from the installed library's types first (Source, gap).
   → verify: a test using it reaches a signed-in page with the username shown, and the session is the same kind of cookie the real sign-in sets.
3. The five files that test sign-in itself keep the real flow: `account.e2e.ts`, `guest-play.e2e.ts`, `headings-invites.e2e.ts`, `look.e2e.ts`, `not-found.e2e.ts`. The other files move to the helper one at a time, each checked for anything it relied on the real sign-in doing (for example the sign-in limit count set by `forwardPlayerIp`).
   → verify: `grep -l "signInAndPick" e2e/*.e2e.ts` lists only those five; the full suite passes on CI.

**21c, four machines** (answer 6 said two; answer 15).
1. e2e runs as four jobs, `--shard=1/4` to `--shard=4/4`, `fail-fast: false`, split by file (Playwright's default without `fullyParallel`: several files rely on the test before them, so tests aren't spread one by one).
2. A last job named `e2e` needs every shard and fails if any fails, because the repository's ruleset requires a check named `e2e` (`.github/workflows/e2e.yml`'s header comment).
   → verify: a pull request shows `e2e` green only when every shard passes; a shard made to fail by a commit that is then reverted turns `e2e` red.
3. If the shards' times differ widely (uneven files), report it to the human before moving files around.

**21d, the checks at least 20% faster** (answers 19 and 20). Who uses it: every session and the human, on each pull request and each merge. Without it: a pull request waits a median 15.0 minutes for e2e (28 green runs, 2026-12-25), plor.app switches 13.0 to 16.4 minutes after a merge (14 merges), and a queue builds when several sessions push at once.
1. CI's log prints each test's time (`reporter: "list"`). Hypothesis: a few files hold most of the extra time; wrong if it is spread evenly.
   → verify: `npm run e2e:split -- times <the shards' logs>` lists 102 parts.
2. `scripts/e2e-split.ts` gives each machine its share by time, from `e2e/times.json`, as a Playwright `--test-list` (documented at `https://playwright.dev/docs/test-cli`). It reads the suite from Playwright's own JSON list, so a new file is always in a share, timed or not.
   → verify: the shares of all machines together are the whole list, each part once (`scripts/e2e-split.test.ts`); on CI the shards' passed tests add up to `playwright test --list`'s total.
3. `ci.yml` on pull requests and `main` only; the secret scan in its own `secrets.yml`, unchanged; superseded pull request runs stop.
   → verify: one `check` and one `db` per commit, two `secrets`; an older run ends `cancelled`; a run on `main` never does.
4. Refresh `e2e/times.json` with step 1's command when the shards drift apart. A stale time only makes them uneven.

## Acceptance criteria
- [x] The Next.js upgrade is merged and local e2e starts its server (answer 7).
- [x] `boards.e2e.ts:223` and `play.e2e.ts:232` pass on a built app, each with its cause recorded (answer 2).
- [x] Local and CI e2e both run on `npm run build` + `npm run start`; nothing runs e2e on `next dev` (answer 3).
- [x] A guest's Start pressed before the bot check has loaded waits for it, up to 10 seconds (answers 12 to 14).
- [ ] *Dropped with 21b (answer 18):* only the five sign-in files use the real sign-in; the admin key never appears in a file, a commit or CI's log (answer 5).
- [x] e2e runs on four machines and the required `e2e` check passes only when all do (answers 6 and 15).
- [x] `main` still runs the full suite after each merge (answer 4): run 51497057007 started all four shards on #350's merge commit.
- [x] 21d: e2e on a pull request at least 20% under the 15.0 minutes it took, with every test still run and `check`, `db`, `e2e` and `secrets` all reporting.
- [x] Evidence records the e2e job's time before (the #237 table) and after each sub-ticket.

## Out of scope
- Running tests in parallel on one machine (`workers` stays 1: the tests share one database).
- Changing what any test checks, beyond the two built-app failures.
- Dropping or shortening `main`'s run after a merge (answer 4).
- The retry on CI (DECISIONS.md, 2026-11-06) stays as it is.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 4 machines | 21c's shards | Claude, 2026-12-23, told to the human (answer 15); the human's first pick was 2 (answer 6) |
| 6 machines | 21d's shards | Claude, 2026-12-25, told to the human (answer 19) |
| The five sign-in files | 21b's real-sign-in files | `grep -l "Email me a sign-in code\|emailedCode" e2e/*.e2e.ts`, 2026-11-16 |
| The #237 times | Evidence's before | PR #237's two runs, 2026-11-16 |
| 3 minutes | The web server's `timeout` for the build and start, 21a step 2 | The human, 2026-11-16 (answer 11); #237's built run took about 1.4 min on CI |
| 10 seconds | `BOT_CHECK_LOAD_MS`, how long an early Start waits for the bot check's script | The human, 2026-11-16 (answer 14) |

## Removes
- The `npm run dev` web server in `playwright.config.ts` (21a), and ROADMAP's Next revision item "Run e2e on a production build", which 21a does.
- The single `e2e` job's test step, replaced by four shards and the joining `e2e` job (21c).
- Playwright's `--shard` on CI, and `check` and `db` on a push to a branch with no pull request (21d).

---
*Fill in the sections below at the end.*

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Next.js deploying, "Node.js server": `npm run build` then `npm run start` | `npm run build && npm run start -- -p <slot port>` | The slot's own port (PROCESS-parallel-sessions); `next start` takes `-p` |
| Playwright webServer: `reuseExistingServer` commonly `!process.env.CI` | `false` everywhere | Answer 3: one way, the built app; a reused server could be a running `next dev` |
| Playwright sharding: `--shard` divides by test count | Shares by measured time, through `--test-list` | By count, shards 2 and 4 took 14 minutes and 1 and 3 took 9 |
| Playwright sharding: merge the shards' blob reports into one HTML report | Each shard's log and one joined `e2e-videos` artifact | Nothing here reads an HTML report; the log and the videos are what sessions use |

## Evidence
**21a's two built-app failures (answer 2), causes found 2026-11-16, both in the tests:**
- `boards.e2e.ts:223` (now `:223`, the reload at `:227`): Today's card fetched yesterday's board as the sign-in landed, before the test dated the viewer's account back and made the friend; `onBoard` (`src/friends/leaderboard.ts`) leaves out a friends-board account made after its day (M19 19c). PR #237's built run: `expected [] to deeply equal` the two names, first try and retry. Passed locally once on a built app before the fix (the race), and after it in the full local run and on CI.
- `play.e2e.ts:232`: `strict mode violation ... resolved to 2 elements: <p role="alert">Something went wrong (internal). Try again.</p>` and `<div role="alert" ... id="__next-route-announcer__">Offbeat</div>`, locally on a built app before the fix (as in #237). After: passes (both files, `11 passed (56.5s)`).

**The guest's early Start (answers 12 to 14).** Before the fix, the new test (`guest-play.e2e.ts`, "a Start pressed before the bot check has loaded waits for it") failed with the page showing `alert: The check isn't working on our side right now. Try again in a few minutes.`; `guest-play.e2e.ts:58` had failed 1 of 3 (`--repeat-each=3`). After: the guest file `6 passed (44.7s)`; `:58` and the new test with `--repeat-each=3`, `12 passed (59.0s)`.

**The built app in the full suite.** Locally (slot 3, before the guest fix): `194 passed (16.6m)`, 2 failed (`feel.e2e.ts:52`, flaky before M21; `guest-play.e2e.ts:58`, fixed above). On CI, #238 at `d355247`: the e2e job passed, its test step 23:48:12 to 00:02:19 UTC, 14.1 min with the build (`194 passed (14.1m)`, 2 flaky: `feel.e2e.ts:52`, `player-screens.e2e.ts:158`), against 19 to 30 min a run on `next dev` before (the last 30 runs, 2026-11-16).

**21c, four machines (2026-12-24 UTC).** Before: the last 46 green e2e runs took a median 24.8 minutes, 32.4 at most; the newest, run 49912657670, spent 22.6 of its 25 in 285 tests on one worker. After, run 51493019178 at `c4389d5`: 71, 71, 73 and 70 tests, 285 in all, every one passed on its first try; the shards took 7.1, 7.7, 6.9 and 6.2 minutes, and `e2e` was green 8.0 minutes after the first shard started. Hypothesis (8 to 10 minutes; wrong if a shard took over 11 or a test needed another file to have run first) held. The joined `e2e-videos` artifact is 47,052,586 bytes, kept until 2027-01-07.
A failed shard: with a test that fails on purpose (`1214fcb`, reverted in the next commit), run 51494444056 had shards 1 to 3 green and shard 4 red, the `e2e` job logged `shards: failure` and failed, and the joined videos were still made.

**21d, six machines by time (2026-12-26 UTC).** Before, 28 green runs on 2026-12-25: e2e a median 15.0 minutes, its slowest shard 14.5. Four shards' logs at `c9ab8fc` (run times 8.3, 10.5, 6.5 and 10.0 minutes) held 102 parts, 1,914 seconds. The hypothesis held in part: `live-match.e2e.ts` alone is 264 seconds and `planted.e2e.ts` 109, but the rest is spread over 98 parts, so the split was the fix, not a few tests.
After, run 51867769951 at `0b3db30`: shards 1 to 6 took 8.6, 8.6, 7.2, 7.4, 7.6 and 7.7 minutes, 41% under the slowest shard before, and 43 + 58 + 62 + 55 + 55 + 68 = 341 tests passed, the whole list, none retried. `check` 1.2 minutes, `db` 3.8, one of each per commit; `secrets` twice.
The wait for a free machine is outside these times, and that night it was longer than the run: 64 of the last 152 pull request e2e runs were for a push a newer one had already replaced, and 188 `ci` runs repeated a pull request's own. A run's machine time is about the same (47 minutes for the six shards, 46 for the four), so what frees machines is dropping those. A workflow-wide cancel made the new run wait for the old run's `e2e` job, which always runs, to get a machine (runs 51866624298 and 51867429041); with the cancel on the shards, #404's next push had its shards in line within a minute (runs 51867556314 and 51867769951).

## Evidence, earlier
**The Next.js upgrade (answer 7).** `main` has `"next": "16.4.5"` (#235, merge commit `0f577d9`). In slot 3 on this branch, 2026-11-16, after `npm ci`: `npx next --version` → `Next.js v16.4.5`; `npx playwright test --project=chromium e2e/admin-area.e2e.ts` → `4 passed (45.3s)`. On 16.4.2 the same command ended `Error: Process from config.webServer was not able to start. Exit code: 1` at the upgrade notice (2026-11-16, slot 2). Hypothesis held: the notice was the cause.

## Review
21a, by the `reviewer` agent (2026-11-16, fresh context):
- Blocking findings and how each was fixed: (1) the ticket, ROADMAP row and handoff still said 21a hadn't started, and the "production build" ROADMAP item wasn't closed: filled in with this commit. (2) `leaderboard-graph.e2e.ts:127` may have the same race as the boards test (no reload after its setup), "blocking only if CI shows it failing": it passed in the local full run and on CI, so deferred.
- Deferred to ROADMAP "Next revision": `leaderboard-graph.e2e.ts:127`'s possible race; HANDOFF's `.next/dev` note now applies to `npm run dev` only (fixed in the handoff); `e2e/test-run.e2e.ts:55`'s comment about `next dev`; `player-screens.e2e.ts:158` flaky on the built app (passed 3 of 3 locally); `reuseExistingServer: false` is Playwright's default (kept explicit).

21c, by the `reviewer` agent (2026-12-24, fresh context):
- Blocking findings and how each was fixed: (1) re-running one failed shard would have joined only that shard's videos, as the first join deleted the others: the shards' artifacts now stay 14 days, and the join takes the newest of each name (`merge-artifacts.ts`, `latest: true`; read, not run). (2) The handoff's M21 paragraph and this ticket's Goal still said two machines: corrected.
- Deferred: none.

21d, by the `reviewer` agent (2026-12-25, fresh context, at `cbd7204`):
- Blocking finding and how it was fixed: a test file or project whose name the split's pattern didn't match (a second dot, a subfolder, a hyphen) ran on no machine with `e2e` green. The split now reads Playwright's JSON list, with a test for those names; with a file `e2e/sub/b.v2.e2e.ts` added by hand, the shares held it (342 tests of 342).
- Fixed too: `scripts/migrations.ts`'s comment on when CI runs it; the look audit's repeated `reporter`.
- Deferred to ROADMAP "Next revision": `times` from only some shards' logs overwrites the rest; nothing reports a part with no time.
- Its open question, whether moving `secrets` to its own workflow could stop Vercel's Deployment Checks from matching: "GitHub uses the names of jobs to identify which checks are the same across instances" (vercel.com/docs/deployment-checks, last updated 2026-12-08), and the job's name is unchanged.
