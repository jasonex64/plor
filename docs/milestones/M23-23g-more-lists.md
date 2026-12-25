# M23 23g — Twenty-one more researched lists

**Status:** built 2026-12-25, in one PR, no migration; waits on the human's word to merge, then on their own `npm run base -- hosted load lists`, which puts the answers on plor.app.

## Goal
Offbeat has 42 researched questions in place of 21, so two weeks pass before one comes back.

## Who uses it / what breaks without it
- Used by: every Offbeat player; the human, who drafts a week of days at a time.
- Breaks without it: a day asks three lists, so 21 lists are used up in a week and every question repeats the next.

## Source
- The human, 2026-12-25: "lets work on adding more questions (can we do that in website?) otherwise we can just do a batch here im assuming the question gets approved first, then u do a search on the possible answers?" Shown the 21 below, the human: "sure research is fine".
- How a list is researched: `.claude/skills/research-list/SKILL.md`, from the human's answers 1 to 4, 17 to 24, 34 and 35 in `M23-offbeat-on-a-clock.md`. The file's format: `M23-23a-researched-lists.md`.
- Lists may be asked before the human has looked through them (the human's pick, 2026-12-25: "Yes, anywhere"), which replaces answer 15's last condition.

## The questions
Already in the bank (9): sauce, cocktail, dog breed, flower, piece of furniture, item of clothing, toy, board or card game, and breakfast food, whose old wording "Name a breakfast cereal or porridge" becomes "Name a breakfast food".
New (12): pizza topping, ice cream flavor, fast food chain, sea creature, something in a bathroom, something you pack for a trip, job, hobby, Halloween costume, phobia, cartoon character, mascot.

## Assumptions
1. The nine old questions leave their WordNet or Wikidata answers for the list, as the first 21 did (23b).
2. No refused texts exist to test the lists against: `private.missed_answer` is empty on plor.app since 23f-3b's wipe (read 2026-12-25).

## Acceptance criteria
- [x] The 21 list files validate, each with `passes: 2` (`npm run content:validate`).
- [x] Every name in their bank questions is on its list (the validator checks).
- [x] Loaded on the local stack, each category's members equal its file (`scripts/research.db.test.ts`, over 42 keys).
- [x] A day on a clock can be built from every one of the 42 lists (one run over all 42; Evidence).

## Out of scope
- A box on the admin page to suggest a question (inbox #260).
- The Puzzles page, which the week-ahead drafting work is changing.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 21 | Questions researched here | The human, 2026-12-25, "sure research is fine", to the 21 shown |
| 2 passes | Each list | Answer 3 |
| 60 seconds | The hook limit of `scripts/research.db.test.ts` (`LISTS_HOOK_MS`) | Claude: 21 lists already took 13 s on slot 3 (ROADMAP, For M24) and vitest's own limit is 10 s |

## Plan
1. Keys and scopes first (`data/categories.json`), then pass 1 and pass 2 per list by the skill, a fresh sonnet agent each → verify: every file says `passes: 2` and parses.
2. Bank entries from each list's own first common and uncommon answers → verify: `npm run content:validate`.
3. Load all 42 on the local stack → verify: `scripts/research.db.test.ts`.

## Removes
The nine categories' WordNet and Wikidata roots in `data/categories.json`, and the old names in their bank questions. The old answers stay in the database, as they did for the first 21 (23b-3): other categories may share them.

---

## Source diff
| Source says | We built | Why different |
|---|---|---|
| Pass 1 and 2 search the web widely (the skill) | Both searched, but many answers, the rare ones most of all, come from the model's own knowledge | Searches returned titles and links, and pages are read on a budget of 100 an hour shared by all agents; it ran out during pass 1. Pass 2 of 18 lists waited an hour for it; phobia, packing and Halloween costume were checked with it nearly spent |
| Each refused text is on the list or named as left off | Not done | None are stored (assumption 2) |
| Doubtful answers are marked for the human | Also marked: innocent names holding a word on Plor's bad-word list (Sex on the Beach, Dick Tracy, pussy willow) | The human can strike them on `/admin/lists`; the game doesn't filter answers |

## Evidence
- `npm run content:validate`: `CONTENT OK content: 42 file(s)`. All 21 say `passes: 2`.
- `npx vitest run scripts/research.db.test.ts --no-file-parallelism`: 76 passed, 42 of them "has exactly the answers of its list file", and 12 new typed answers accepted or refused.
- The clock day, the draft, the fill and the Lists page over the new files: `npx vitest run src/app/api/admin/puzzles src/game/fill-today.db.test.ts src/app/api/admin/lists scripts/lists.db.test.ts scripts/hosted-lists.db.test.ts --no-file-parallelism`: 60 passed. `npm test`: 4,043 passed.
- A day from every list: a copy of `clock/route.db.test.ts` with all 42 lists loaded and one more test, 14 days of three lists each with six rare examples per question: passed on 2026-12-25. The copy was thrown away, as loading 42 lists in a second file adds its time to every CI run.
- The load on tables an earlier test emptied: `scripts/research.db.test.ts` timed out at 60 s, three runs of three, as Postgres planned for empty tables; with nested loops and whole-table reads off on that test's connection, 76 passed in 15 s from the same state. plor.app's tables are full, so its load is not planned this way.
- A list whose answers plor.app does not have yet is never drafted or filled in: `private.loaded_lists` asks for a researched root, so the nine keys that exist there with old roots don't count (read in `20261225220000_draft_on_the_site.sql`).
- Size, measured by loading on the local stack: 21 lists 16.4 MB, the 21 new ones 23.6 MB. plor.app's and riftmate's databases were 462 MB together on 2026-12-25, so about 486 MB of the Free plan's 500 after the load.

| List | Answers | Common | Uncommon | Rare | Doubtful | Brands |
|---|---|---|---|---|---|---|
| sauce | 1034 | 44 | 341 | 649 | 69 | 202 |
| pizza_topping | 921 | 46 | 180 | 695 | 33 | 26 |
| ice_cream_flavor | 950 | 42 | 247 | 661 | 46 | 138 |
| cocktail | 977 | 52 | 222 | 703 | 73 | 1 |
| breakfast_food | 1100 | 41 | 371 | 688 | 27 | 236 |
| fast_food_chain | 929 | 38 | 167 | 724 | 118 | 0 |
| sea_creature | 1199 | 48 | 210 | 941 | 143 | 0 |
| dog_breed | 919 | 45 | 240 | 634 | 27 | 0 |
| flower | 988 | 53 | 200 | 735 | 46 | 0 |
| furniture | 1024 | 38 | 280 | 706 | 156 | 258 |
| clothing | 1046 | 57 | 218 | 771 | 79 | 15 |
| toy | 753 | 49 | 242 | 462 | 77 | 294 |
| bathroom_item | 814 | 36 | 162 | 616 | 54 | 168 |
| packing_item | 867 | 61 | 248 | 558 | 25 | 11 |
| job | 1518 | 60 | 358 | 1100 | 54 | 0 |
| hobby | 1224 | 47 | 303 | 874 | 31 | 30 |
| halloween_costume | 2035 | 48 | 409 | 1578 | 19 | 52 |
| phobia | 454 | 34 | 140 | 280 | 28 | 0 |
| cartoon_character | 2455 | 53 | 472 | 1930 | 126 | 0 |
| mascot | 743 | 47 | 323 | 373 | 91 | 0 |
| tabletop_game | 1329 | 55 | 275 | 999 | 139 | 938 |

23279 answers in all, 1461 of them marked doubtful.

## Review
The `reviewer` agent, 2026-12-25, over the whole diff and every answer name in the 21 files. Each finding's fix:
- `tabletop_game.json` was not in the file's own format, which failed `npm test`: rewritten with `formatList`.
- "Every one of the 42 lists" was ticked on tests that load nine at most: run over all 42 (Evidence).
- Slurs and ethnic caricatures: three answers and three answers' other names removed. The Aunt Jemima brand stays, marked doubtful, for the human to strike.
- About 35 pairs of lines for one thing: merged, or their wrong other names removed.
- 315 everyday answers marked rare: now uncommon. More will turn up; the Lists page re-ranks them.
- Bare IKEA first names, furniture shops and river animals on the sea list: marked doubtful.
- Deferred to ROADMAP "Next revision": the Lists page over lists not loaded yet, look-alike examples in some questions, and the skill's step 4.
