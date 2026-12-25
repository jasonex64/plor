// The live games' names in the code and the database, apart from their rules (games.ts), which only the server loads.
export const GAMES = ["favorites", "planted"] as const;
export type Game = (typeof GAMES)[number];
