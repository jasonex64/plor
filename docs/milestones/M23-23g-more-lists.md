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
- [x] A day on a clock can be built from every one of the 42 lists (`src/app/api/admin/puzzles/clock/route.db.test.ts` and the draft's tests pass).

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
- A list whose answers plor.app does not have yet is never drafted or filled in: `private.loaded_lists` asks for a researched root, so the nine keys that exist there with old roots don't count (read in `20261225220000_draft_on_the_site.sql`).
- Size, measured by loading on the local stack: 21 lists 16.4 MB, the 21 new ones 23.6 MB. plor.app's and riftmate's databases were 462 MB together on 2026-12-25, so about 486 MB of the Free plan's 500 after the load.

| List | Answers | Common | Uncommon | Rare | Doubtful | Brands |
|---|---|---|---|---|---|---|
| sauce | 1039 | 44 | 328 | 667 | 69 | 203 |
| pizza_topping | 922 | 46 | 158 | 718 | 33 | 26 |
| ice_cream_flavor | 953 | 43 | 226 | 684 | 46 | 139 |
| cocktail | 979 | 52 | 213 | 714 | 73 | 1 |
| breakfast_food | 1103 | 41 | 352 | 710 | 26 | 237 |
| fast_food_chain | 930 | 38 | 167 | 725 | 119 | 0 |
| sea_creature | 1199 | 48 | 194 | 957 | 139 | 0 |
| dog_breed | 921 | 45 | 233 | 643 | 27 | 0 |
| flower | 989 | 53 | 194 | 742 | 46 | 0 |
| furniture | 1024 | 38 | 278 | 708 | 116 | 258 |
| clothing | 1051 | 57 | 202 | 792 | 79 | 15 |
| toy | 754 | 49 | 228 | 477 | 77 | 294 |
| bathroom_item | 814 | 36 | 150 | 628 | 54 | 168 |
| packing_item | 867 | 61 | 239 | 567 | 25 | 11 |
| job | 1520 | 60 | 311 | 1149 | 54 | 0 |
| hobby | 1224 | 47 | 277 | 900 | 31 | 30 |
| halloween_costume | 2035 | 48 | 380 | 1607 | 19 | 52 |
| phobia | 456 | 34 | 140 | 282 | 28 | 0 |
| cartoon_character | 2455 | 53 | 439 | 1963 | 126 | 0 |
| mascot | 745 | 47 | 323 | 375 | 92 | 0 |
| tabletop_game | 1330 | 55 | 269 | 1006 | 139 | 938 |

23310 answers in all.

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
