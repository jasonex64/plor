# M41 — Clear the old imported answers

**Status:** built 2026-12-25, in one PR with one migration; waits on the human's word to merge, which is also the word to delete the live rows.

## Goal
The live database drops the WordNet and Wikidata answers no game reads, so there is room for more researched lists and for players.

## Who uses it / what breaks without it
- Used by: the human, who adds Offbeat lists; every player, whose runs need room to be stored.
- Breaks without it: plor and riftmate share 500 MB on Supabase's Free plan and stand at about 486. Over it (averaged over the billing month), Supabase can restrict both projects. A list takes about 1.1 MB, so about a dozen more fit.

## Source
- The human, 2026-12-25: "yes", to "want me to look into clearing out the old imported answers to free up room?"
- SOURCES.md, Supabase pricing (M15). Its docs page "Understanding Database and Disk Size" says the 500 MB is summed over an organization's projects and averaged over the billing period, and that deleted rows keep their space until a `vacuum full` (read 2026-12-25).
- M23: Offbeat is asked and judged from researched lists alone (answers 17 to 24).

## What reads the old answers
| Reader | What it reads |
|---|---|
| Offbeat (play, drafting, the day that fills itself, `/admin/lists`) | Researched lists only: `build_clock_day`, `loaded_lists` and `list_guard` refuse any other category. Beside them, four old things an admin accepted for a list (mattress, satchel, tiramisu, LSD), which are kept |
| Fragments, Tilt | `private.dictionary_word`, a table of its own, untouched |
| Live games | Tables of their own, untouched |
| `/admin/base` (look up a thing) | Any thing. After this it finds researched answers only |
| `private.category_pool` | Nothing in the app calls it |

## Acceptance criteria
- [x] Each researched list has the same answers, names and judging after as before, an admin's edits included.
- [x] Every other thing and category is gone, and the space with it, without a `vacuum full`.
- [x] The migration changes nothing if a stored day or a run names a thing that would go.
- [x] The games' and admin pages' tests pass on a database that has been cleared.
- [ ] After the merge: the live counts equal the ones under Numbers, and the size has dropped (read through the connector).

## Out of scope
- The scripts and files that import the old answers (`scripts/base.ts`'s sets, `data/manifests/`, the old categories and bank questions): ROADMAP, Next revision.
- The dictionary (52 MB): Fragments and Tilt read it.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 283,484 things, 879,312 names, 375,613 facts, 243 categories | Live, before | Read 2026-12-25 through the connector |
| 35,829 things, 106,360 names, 35,783 facts, 46 categories | Live, what stays | The migration's own rule, run as a read the same day |

## Plan
1. The migration → verify: `scripts/clear-old-answers.db.test.ts`.
2. The same at the live size on a local stack → verify: sizes, time and a fingerprint of every list before and after.
3. The games' and admin's tests on that cleared database → verify: all pass.

## Removes
Live rows only, listed above. **It can't be undone:** the Free plan has no backup to download. The old answers could be imported again from their public sources, but not to the exact same rows, unless the snapshots on the human's PC (`data/snapshots/`, not checked) are still there.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Delete, then `vacuum full` (Supabase) | The tables are emptied and the kept rows put back | A migration runs in a transaction, where `vacuum` can't; and it writes far less to the disk |

## Evidence
- `npx vitest run scripts/clear-old-answers.db.test.ts`: 8 passed. With the line that keeps accepted additions taken out of the migration, 3 of the first 4 failed.
- At the live size (the 42 real lists, and made-up old rows up to 283,486 things, 849,330 names, 375,444 facts), applied by the repo's own `supabase db push`: 5.4 s for the whole command; the answer tables went from 320 MB to 36 MB; the fingerprints of every list's members and names were the same before and after. The log row says 247,655 things and 197 categories went.
- A `set statement_timeout` at the top of a file does hold for the block after it under `db push` (a scratch file with 1 s and a 2 s sleep was stopped).
- On a database cleared the same way (the first version of the file, whose statements are the same): `supabase test db`, 1,066 passed; the lists', Offbeat's, Tilt's and Fragments' db tests, 132 passed; `src/app/api/admin`, 82 passed.
- Live, read only: no stored day or run names a thing that would go.

## Review
- Blocking findings and how each was fixed: the `reviewer` agent (fresh context, 2026-12-25) pushed the first version with the repo's CLI and it failed, changing nothing: `lock table` needs a transaction block and `db push` opens none. The migration is now one `do` block, pushed for real at the live size. It found no row wrongly deleted. Its other point, that the stop check was tested on one of its five branches, is fixed too.
- Deferred to ROADMAP "Next revision": none. Known: a player's request that holds one of these tables at that moment could deadlock with it; Postgres stops one of the two, and if it is the migration, nothing has changed and the job is run again.
