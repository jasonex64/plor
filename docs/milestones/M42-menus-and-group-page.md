# M42 — Plor's own drop-downs, and a tidier group page

**Status:** 42a, 42b and 42c built in PR #396; waits on the human's word to merge. No migration.

## Goal
Every drop-down on the site opens Plor's own menu, not the device's, and a group's page reads as a page about that group.

## Who uses it / what breaks without it
- Used by: every signed-in player with a group (the group page, Today's board picker), hosts of a Biggest Fan room (five settings), the admin (two pickers).
- Breaks without it: the closed box is Plor's but the list that opens is the device's, in its own font and colours. On a group's page the name looks like a form field, and choosing "New group…" shows the new group's form above the old group's details.

## The human's words (2026-12-25)
- "the drop-down menu. It's just like the default Apple one. Like for example, when I do groups and I try to click which group I want, it's just default Apple one. I think we should have our own drop-down menus. Have that be a thing everywhere."
- "the group page is a bit ugly. [...] just doesn't look very polished." (with a picture of the name card, "New group…" chosen)

- On the card "Pick the group page layout to build with the new drop-downs": **"A. Name is the drop-down"**, whose text was "Tap the big group name to switch groups or start one. I build the new drop-downs everywhere, then this page."

## Design (Claude's, approved with layout A; the mock is `docs/research/mocks/42a/`)
- **One `Dropdown` component** replaces every `<select>`: `src/app/groups.tsx`, `src/app/leaderboard.tsx`, `src/app/live/settings.tsx`, `src/app/admin/puzzles/clock-day.tsx`, `src/app/admin/lists/lists.tsx`, and the sample in `src/app/admin/kit/kit.tsx`. The kit's `.select` goes. It is the APG's Combobox with a listbox popup: arrows, Home, End, a letter, Enter, Escape. It closes as every menu does (`src/app/dismiss.ts`). In a live room it takes the room's own paper and marker.
- **The group page, layout A:** the name is the card's title and the drop-down that switches groups, ending in "New group". Under it the members' avatars, the count, the start date and Invite, the page's main button.
- **A ⋯** holds Open this group first, Rename, Reset invite link, Leave and Delete, with only what the player may do now. Rename, New group and Invite open in a dialog like the writing box. "Group details" and the "Invite players" card go; what they held is in the card, the ⋯ and the dialogs. The cards' small triangles become the drop-down's chevron everywhere.
- **Replaces:** M24's answers 14 and 15 on where "New group…" and the star sit, and M25's "Group details", on the human's approval of this ticket.

## Source
- WAI-ARIA APG Combobox and Disclosure patterns (`docs/SOURCES.md`). The group's ⋯ is the site's one disclosure menu (`ReactMenu`).
- `docs/DESIGN.md`: the kit's Dropdown, "A group's page", "The Groups tab", the ⋯ menu.
- `docs/milestones/M24-groups-tab-and-favourites.md`, `M25-less-on-the-page.md`, `M30-filled-kit.md`, `M37-group-invites.md`.

## Sub-tickets
- **42a** the mock (this one). **42b** the drop-down, everywhere. **42c** the group page.

## Acceptance criteria
- [x] **42a** The mock's menus and both layouts work by mouse and keyboard: `node docs/research/mocks/42a/check.mjs`.
- [x] **42b** No `<select` is left in `src/`, held by a lint rule with a test that shows one failing.
- [x] **42b** A drop-down opens, moves, picks and closes by mouse and by keyboard, and never widens the page at 320px. Playwright (`e2e/dropdown.e2e.ts`), `@visual`.
- [x] **42c** Switching, starting, renaming, starring, inviting to, leaving and deleting a group all work from the new page, and a member who isn't the creator sees no Rename, Reset or Delete. Playwright (`e2e/groups.e2e.ts`, `e2e/group-invites.e2e.ts`), `@visual`.

## Out of scope
- Who may do what in a group, and any table: no migration. The member count in the group menu is one more field in `GET /api/groups`.
- The boards' rows: PR #394 frames them.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 44px | a menu's row and button | the kit's one control height (DESIGN.md) |
| 340px or 60% of the window | a menu's tallest, then it scrolls | Claude's, in the mock the human picked from (2026-12-25) |
| 5 avatars, 3 under 480px | the group card | Claude's, in the mock the human picked from (2026-12-25) |

## Plan
1. 42a: mock → verify: `check.mjs` exits 0.
2. 42b: the lint rule and its failing test, then the component → verify: `npm run lint`, the drop-down's e2e, and the e2e files that used `selectOption` (`groups`, `today`, `lists`, `clock-approval`, `live-match`).
3. 42c: the page → verify: `e2e/groups.e2e.ts`; DESIGN.md updated.

## Removes
42a: nothing, it only adds. 42b: the kit's `.select`, the `select` rules in `globals.css`, `leaderboard.module.css` and `live.module.css`. 42c: "Group details", the "Invite players" card, the star button beside the name, and the "Go to today's puzzle" button in Members, which the tabs do.

---
## Source diff
| Source says | We built | Why different |
|---|---|---|
| APG Combobox: Up, Home, End and printable characters are optional, and the popup may stay closed on typing | Up and Down also open the list; a letter moves only while it is open | One rule to learn: open it, then move |
| APG Combobox: Tab leaves, some select-only examples pick on Tab | Tab closes and picks nothing | It closes as every menu here does (`src/app/dismiss.ts`) |
| CLAUDE.md: one PR per sub-ticket | 42a, 42b and 42c in PR #396 | The human asked for the page and the drop-downs as one thing and sees them together before the merge |
| The mock's list has a soft shadow | A hairline, no shadow | Only what can be pressed has a shadow (M14 14b-10; `e2e/calm.e2e.ts`) |

## Evidence
- 42a (2026-12-25): `node docs/research/mocks/42a/build.mjs cheesecake <out.html>`, then `node docs/research/mocks/42a/check.mjs <out.html> <folder>`: 16 checks, all ok (menus by mouse and keyboard, both layouts, no sideways scroll at 320, 390, 700 and 1280px).

## Review
- Blocking findings and how each was fixed:
- Deferred to ROADMAP "Next revision":
