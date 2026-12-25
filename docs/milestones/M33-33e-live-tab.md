# M33 33e — the Live tab

**Status:** done: built, reviewed and merged on the human's "Yeah, just merge whatever" (2026-12-25); no migration.

## Goal
Live games have a tab of their own, so Today stays the daily games.

## Who uses it / what breaks without it
- Used by: anyone who wants to start or join a live game, signed in or not.
- Breaks without it: nothing on Plor leads to `/live`; only someone told the address can play.

## The human's words (2026-12-25)
- "instead of like play should be the daily games, we should have a separate tab called like live or like rooms or something else. You know what I mean? I don't know where it is right now, but hopefully it's not interfering with the anything else."
- On a card, "Pick what the new Live tab opens": **"A page of live games"** ("A Live tab next to Today with a card for Biggest Fan and a box to join by code. Planted gets its own card there later."), over going straight into Biggest Fan and over calling it Rooms.

## Source
`docs/milestones/M33-33b-rooms.md` ("What a player can do"), `docs/milestones/M14-14a-1-shell.md` (the tabs), `docs/DESIGN.md` ("A calm frame, loud moments"), the rooms' crayon look (`docs/research/mocks/33a/`).

## Acceptance criteria
- [x] Live is the second tab, after Today, on the phone's bar and in the sidebar, marked as current on `/live`; nothing scrolls sideways at 320 px (`e2e/shell.e2e.ts`).
- [x] `/live` shows Biggest Fan and Join a room, signed in and signed out (`e2e/shell.e2e.ts`, `e2e/live-rooms.e2e.ts`).
- [x] A code typed there in lower case opens that room, which asks for a name (`e2e/live-rooms.e2e.ts`).
- [x] Play opens `/live/biggest-fan`, where a room is made; leaving a room comes back to the tab (`e2e/live-rooms.e2e.ts`).
- [x] A room's link, `/live/<code>`, works as before (`e2e/live-rooms.e2e.ts`).

## Out of scope
- Planted's tile (M36), and a way to Live from the signed-out front page: the human is asked.

## Numbers
| Value | Used for | Origin |
|---|---|---|
| 5 | tabs in the phone's bar | the four there were (M14 L17) and Live |
| The picture's points and sizes | the fan on Biggest Fan's tile | this drawing's own; its colours and lines are the mock's (`src/app/live/crayon-lines.ts`) |
| 7 to 12 rem, 10 px, 1.1 | the code field's width, the gaps in a tile's foot and the join row, the tile name's line height | Claude's, seen at both sizes: a code's four spaced letters and Join on one row at 320 px; 10 px is a card's own gap (`src/app/kit.module.css`, `.card`) |
| 0.85, 2, 11, -1.5, 1.7 | the grain in the picture's wax | Claude's, by eye, to match the rooms' grain (`src/app/live/crayon.tsx`, `makeTextures`) |
| 96 px, 9 | the width of a tile's Play, and the wobble (seed) of Biggest Fan's crayon one | Claude's, by eye at both sizes, 2026-12-25 (#382): one width, so two games' Plays match side by side; the rest of each button is its rooms' own |

## Plan
1. The page and the tile → verify: seen at both sizes, light and dark.
2. The tab, and Biggest Fan's start moved from `/live` to `/live/biggest-fan` → verify: `e2e/shell.e2e.ts`, `e2e/live-rooms.e2e.ts`.

No migration, no new route on the server.

## Removes
`/live` as Biggest Fan's own start screen: it moved to `/live/biggest-fan`.

## Source diff
| Source says | We built | Why different |
|---|---|---|
| M14 L17: four tabs | five | the human's words above |
| 33b: `/live` makes and joins | `/live` joins and leads to `/live/biggest-fan`, which does both | room for a second game |
| `docs/DESIGN.md`: no second font but on a game's own screens | the tile's name is in the game's own hand | the tile is the way into that game, in its look |

## Evidence
2026-12-25, in the cloud container on the local stack:
- **The tab:** `e2e/shell.e2e.ts`, `look`, `buttons` and `screen-readers`: 26 of 29 passed; the 3 that failed wanted the join card's name as an `aria-label`, and passed once it had one.
- **Join, Play, leaving, a room's link:** `e2e/live-rooms.e2e.ts`, "someone who closes the page…", at both sizes, with everyone signed in, as Cloudflare is blocked there. Signed out, as written, it runs in CI only.
- **Seen:** the page at 1280, 390 and 320 px wide, light, and 390 dark; Biggest Fan's start page with its way out, in the dark theme.

## Review
The `reviewer` agent, 2026-12-25. Two blocking, both fixed: the join card had no `aria-label`, which failed three tests; the way out took the theme's accent colour, near invisible on the cream paper in many themes. Fixed too: the focus ring on the tile, the same; no way out of a room's join, removed and failed pages; a code left in the field on coming back; numbers without an origin; the link signed-out visitors get wasn't tested. In ROADMAP: two raised Plays once a second game has a tile.
