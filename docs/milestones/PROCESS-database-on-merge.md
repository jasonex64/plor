# Process: a merge updates the live database, then the site

**Status:** done, 2026-12-25 (PR #368). On, and used by its first migration, the shop's (#365).

## Goal
The human oks a merge, and nothing else: the merge applies its migrations to the live database, and plor.app moves to the new version only once they are in.

## Who uses it / what breaks without it
- **Used by:** the human, who until now pasted `npx supabase db push` into a terminal on the Mac before each merge that has a migration; every session that writes a migration.
- **Breaks without it:** each push ran from a detached checkout of a branch, before its merge. Migrations of parallel branches then met out of order: a push from a branch that lacks a live migration is refused, and so is one whose number is older than the last live one. On 2026-12-25 the live database held `20261225020000_live_rooms`, which `main` did not have yet.

## What the human decided
1. 2026-12-25, asked "Want me to look into making database updates run by themselves when something merges?", then whether the "yes" was for that, for merging #366, or for both: **"both"**.
2. 2026-12-25, on the card "Build database updates that run when you merge?": **"Yes, with a GitHub job"**, whose text was "I build it in a PR. It's off until you add one limited Supabase key to GitHub, flip one Vercel setting and ok the merge." The card said that it changes the rule that live keys stay in Vercel and the password manager. **This is the approval of the security change below.**

## Approaches
| Way | Trade-off |
|---|---|
| **A GitHub Actions job on `main`, and Vercel waiting for it (picked)** | The order is certain and the log is ours. A key has to live in GitHub |
| Supabase's GitHub integration, "Deploy to production" | No key in GitHub. Its docs don't say that it reports a check on every commit of `main`, so Vercel would have nothing certain to wait for, and the site could go live first |
| Migrating inside Vercel's build | The order is certain, but the key that can change the database would sit in the environment the site itself runs in |

## Source
SOURCES.md: Supabase migrations; Supabase access tokens; Supabase managing environments; Vercel Deployment Checks.

## Security change
- **What is new:** two secrets in a GitHub environment, `production-database`: `SUPABASE_ACCESS_TOKEN`, a Supabase token scoped to the one project with **Database: read and write** and **Connection pooling: read only**, and `SUPABASE_PROJECT_REF`. The environment is limited to the branch `main`, so a pull request's job, a fork's included, can't read them.
- **What the token can do:** change or delete anything in that project's database. It is not the `postgres` password, it can be revoked by itself, and it reaches no other project.
- **How it connects:** the CLI asks Supabase for a short-lived login with the token, and connects through the pooler. The CLI accepts any certificate by default, so the script sets `verify-full` and Supabase's CA (Evidence).
- **What the log shows:** the repo is public, so its logs are. A database error's detail, which can hold a player's row, is cut before printing.
- **Who can now change the live database:** whoever can merge to `main`.

## Acceptance criteria
- [x] A migration numbered older than the last live one is applied, not refused: two pull requests can both pass CI and then merge the older one last.
- [x] A new migration numbered below `main`'s newest fails CI, so the live database gets files in the order the tests ran them.
- [x] A migration that removes or renames a table, column, view, function or type, or removes rows, fails CI unless the file has a `-- removes: <what>` line.
- [x] The connection refuses a server whose certificate isn't signed by Supabase's CA.
- [x] A database error's detail doesn't reach the log.
- [x] With either secret missing, the job fails and says which it needs.
- [x] On `main`, the job signs in with the scoped token and reports the database up to date.
- [x] Vercel holds plor.app on the old version until `migrate` passes.

## Turning it on
In this order. #366 (live rooms), whose migration was live before `main` had its file, is merged.
1. **Supabase**, Account, Access Tokens: a new token, only the project `plor-staging`, with Database **read and write** and Connection pooling **read only**.
2. **GitHub**, the repo's Settings, Environments: a new environment `production-database`; under deployment branches, only `main`; two environment secrets, `SUPABASE_ACCESS_TOKEN` (the token) and `SUPABASE_PROJECT_REF` (the project's ID, in Supabase's Project Settings).
3. **Merge this.** Its own run has nothing to apply.
4. **Vercel**, the project's Settings, Build and Deployment, Deployment Checks: add GitHub's `migrate`. Only after step 3, when GitHub knows the check. It is listed only with "Show All Checks" on. Every other check added there is waited for too (Evidence).

Until step 4 the job runs but the site doesn't wait for it, so no pull request with a migration merges between steps 3 and 4.

**When it fails:** plor.app stays on the old version. The broken file is undone whole; files before it in the same merge stay. Fix it in a new pull request, or press "Re-run failed jobs" on the newest run when the cause was outside the repo (an older run lacks files that are live, and refuses). "IPv6 is not supported on your current network" can mean that the token lacks Connection pooling: the CLI hides the refusal behind that message. **To turn it off:** remove the Vercel check first (or no deployment goes live), then revoke the token.

## Out of scope
- **The old site on the new database.** It runs there for the minute or so before the switch, so a migration that removes something the old code reads goes in a later merge than the code that stops reading it. A rule in CLAUDE.md; no check can tell.
- An `update` that overwrites data: not caught by the check, as a backfill is one too.
- Loading the word lists (`npm run base -- hosted load`): still the human's.

## Numbers
None.

## Removes
The human's `npx supabase db push` as the way to the live database, from CLAUDE.md, DECISIONS.md and HANDOFF.md. `npm run base -- hosted load lists`'s message no longer says to run it.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| `supabase link`, then `supabase db push --yes --remote`, with an access token and the database password | `supabase db push --project-ref <ref> --include-all --yes`, with a token alone | `link` needs the token to read the project's API key secrets, and the password isn't limited to one use. The pinned CLI (2.121.0) has no `--remote` flag |
| `supabase/setup-cli` with `version: latest` | The CLI that `package-lock.json` pins | CI tests migrations with the same one |

## Evidence
2026-12-25, in the cloud container, CLI 2.121.0.
- **Older number:** on a local stack holding `main`'s migrations and live rooms', #365's `20261224235000_frame_shop.sql` was refused by a plain push ("Found local migration files to be inserted before the last migration on remote database") and applied with `--include-all`.
- **Broken file:** of two new files, the second failing at its second statement, the first stayed and the second left nothing behind. **Same number twice:** fails on `schema_migrations_pkey`. **A live migration whose file is missing:** refused, nothing changed.
- **What the token is used for:** against a stand-in for Supabase's API, the push made two calls before connecting, `GET …/config/database/pooler` and `POST …/cli/login-role`. Supabase's permission table puts them under Connection pooling (read only) and Database (read and write). The first runs on `main` agreed (below).
- **Certificate:** against a stand-in server with a self-signed certificate, the CLI went on to send its startup message. With `PGSSLMODE=verify-full` and `PGSSLROOTCERT` set to Supabase's CA it closed the connection; with the stand-in's own certificate as the CA it connected.
- **The log:** a real unique-index failure over two rows holding `ann@example.com` had the address in the CLI's output, in both its text and JSON forms, and not in `forPublicLog`'s.
- **The check:** `npm run migrations -- check` prints `MIGRATIONS OK: 32 files`; without its list of older files it names exactly the five that remove something. `npx vitest run scripts/migrations.test.ts`: 49 passed.

2026-12-25, on `main`, times in UTC.
- **Signing in** (run 51750421463, five attempts): without the project's ID it stopped and named both secrets; a token without Database write got a 403 naming `database_write`; two attempts gave the "IPv6" message; the fifth, 07:55:57, printed "Remote database is up to date". None of the first four changed anything.
- **The first migration** (#365, merge `543a5c2`): the job printed "Applying migration 20261225070000_frame_shop.sql..." and passed at 08:05:30; the live database's list then ended with `20261225070000`.
- **The site waited:** Vercel's status on that commit went to "Waiting for checks to complete" at 08:05:22, before `migrate` had passed, and to "Deployment has completed" at 08:14:53. That is 2 seconds after `e2e`, the last of `main`'s checks, so at that merge it waited for more than `migrate`. The setting itself was not seen; this is from the times.

## Review
By the `reviewer` agent, 2026-12-25, on `82539d9`.
- **Blocking, each fixed with a test:** renames passed as harmless; so did a removal built as a string in a `do` block, or after a comment; an error's detail holding JSON, and a bad value quoted in a message, reached the log; nothing kept the live order the same as the tested one (the order check is new); `hosted load lists` still said to run `db push`; nothing tested the certificate setting. The fixes themselves were tested, not reviewed again.
- **Deferred:** ROADMAP, "For PROCESS-database-on-merge".
