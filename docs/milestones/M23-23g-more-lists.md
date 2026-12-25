# M23 23g — Twenty-one more researched lists

**Status:** in progress (2026-12-25).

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
- [ ] The 21 list files validate, each with `passes: 2` (`npm run content:validate`).
- [ ] Every name in their bank questions is on its list (the validator checks).
- [ ] Loaded on the local stack, each category's members equal its file (`scripts/research.db.test.ts`, over 42 keys).
- [ ] A day on a clock can be built from every one of the 42 lists (`src/app/api/admin/puzzles/clock/route.db.test.ts` and the draft's tests pass).

## Out of scope
- A box on the admin page to suggest a question (inbox #260).
- The Puzzles page, which the week-ahead drafting work is changing.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 21 | Questions researched here | The human, 2026-12-25, "sure research is fine", to the 21 shown |
| 2 passes | Each list | Answer 3 |
