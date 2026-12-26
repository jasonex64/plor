// The game's record (docs/milestones/M14-14b-4-game-name-record.md; human, 2026-10-26: "One place, in 14c-1", "Build
// it now, as Offbeat"): its permanent ID, stored with every run, run event, ledger row, comment and reaction
// (DECISIONS.md: Game 1), the name players see, and its address. The ID never changes ("Keep it (Recommended)"); the
// name and the address change freely, and the route folder, `src/app/(shell)/play/`, is renamed by hand with the
// address ("Rename by hand at N1"). Each game's address is its name, so a link says which game it opens once there are
// several (14c-6, answers 12 and 13); game 1 is "Speed Dial" at /play (human, 2026-12-25: "For offbeat, I'm gonna rename
// it to like speed dial"). It was "Offbeat" from 2026-11-14 (docs/milestones/M16-16f-the-shared-pieces.md, 16f-2), and the
// code, its comments, the tables and the docs still call it that, as its ID does: only what a player or an admin reads takes the name
// from here. No imports, so the scripts can load it as the app does.
export const GAME = { id: "offbeat", name: "Speed Dial", path: "/play" } as const;

// The ID under the name the queries use.
export const GAME_ID = GAME.id;

// Game 2's record: its permanent ID (human, 2026-11-06: "substrings (Recommended)"), and its name, "Fragments",
// at /play2 (human, 2026-11-14: "Offbeat and Fragments"; it carried the placeholder "Game 2" before).
export const SUBSTRINGS = { id: "substrings", name: "Fragments", path: "/play2" } as const;

export const SUBSTRINGS_ID = SUBSTRINGS.id;

// Game 3's record: its permanent ID, and its name (human, 2026-12-24: "approve M28 with Tilt"; docs/milestones/M28-letter-values.md).
// Its address is its place among the games, as Fragments' is.
export const LETTER_VALUES = { id: "letter-values", name: "Tilt", path: "/play3" } as const;

// Every game, in the order the app shows them: Offbeat first (M16 16f-2, answer 25), each later one after it.
export const GAMES = [GAME, SUBSTRINGS, LETTER_VALUES] as const;
export type GameRecord = (typeof GAMES)[number];

// The overall board, the games' places (M16 16e-3b, docs/milestones/M16-16e-points-and-boards.md, answer 29): a
// board's choice beside the games, not a game.
export const OVERALL = { id: "overall", name: "Overall" } as const;

// The site's name, as a share text gives it (docs/milestones/M23-23d-the-screens.md, "The share text"). No
// imports, as above.
export const SITE = { name: "Plor" } as const;
