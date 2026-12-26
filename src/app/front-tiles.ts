import { GAME, GAMES, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import type { Days } from "./today-cards";
import { todayCards } from "./today-games";

// The signed-out front page's game tiles (docs/milestones/M27-front-page.md, 27b): one for each game with a day today, in
// the app's order, each saying where the visitor's own run stands, and which holds the page's raised button, as Today's
// cards choose it (src/app/today-games.ts). A finished run carries its points: the visitor's own, on their own tile.
export type Tile = { game: GameRecord; state: "new" | "going" | "done"; points: number | null };

export function frontTiles(days: Days): { tiles: Tile[]; front: number; date: string | null; msToReset: number } {
  const { offbeat, fragments, tilt } = days;
  const of: Record<GameRecord["id"], Omit<Tile, "game"> | null> = {
    [GAME.id]: offbeat.run && (offbeat.run.status === "over" ? { state: "done", points: offbeat.run.points } : { state: offbeat.run.status === "in_progress" ? "going" : "new", points: null }),
    [SUBSTRINGS.id]: fragments && (fragments.status === "finished" ? { state: "done", points: fragments.score!.total } : { state: fragments.status === "in_progress" ? "going" : "new", points: null }),
    [LETTER_VALUES.id]: tilt && (tilt.status === "won" || tilt.status === "lost" ? { state: "done", points: tilt.points } : { state: tilt.status === "in_progress" ? "going" : "new", points: null }),
  };
  const tiles = GAMES.flatMap((game) => (of[game.id] ? [{ game, ...of[game.id]! }] : []));
  const { front } = todayCards({
    [GAME.id]: of[GAME.id] && { over: of[GAME.id]!.state === "done" },
    [SUBSTRINGS.id]: of[SUBSTRINGS.id] && { over: of[SUBSTRINGS.id]!.state === "done" },
    [LETTER_VALUES.id]: of[LETTER_VALUES.id] && { over: of[LETTER_VALUES.id]!.state === "done" },
  });
  return {
    tiles,
    front,
    date: offbeat.run?.date ?? fragments?.date ?? tilt?.date ?? null,
    msToReset: offbeat.run ? offbeat.run.msToReset : offbeat.msToReset,
  };
}

// The tile's way in, by where the run stands.
export const TILE_BUTTON: Record<Tile["state"], string> = { new: "Play", going: "Continue", done: "Result" };
