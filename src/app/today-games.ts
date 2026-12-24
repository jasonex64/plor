import { GAME, GAMES, type GameRecord } from "@/platform/game";

// Which of Today's game cards show and which is in front on opening (docs/milestones/M16-16f-the-shared-pieces.md,
// 16f-2; the human's answers 5, 7 and 25). A game's day: null when it has no approved day today, else whether the
// player's run is over (a game not started or in play is left to play).
export type DayState = { over: boolean } | null;
type GameId = GameRecord["id"];

// The cards of the games with an approved day, in the app's order, Offbeat first (answers 7 and 25); with none, Offbeat's
// card says there is no puzzle, as it did before Fragments had a card. In front: the first one left to play, or the first
// once all are over (answer 5).
export function todayCards(days: Record<GameId, DayState>): { cards: GameId[]; front: number } {
  const cards = GAMES.map((game) => game.id).filter((id) => days[id] !== null);
  if (cards.length === 0) return { cards: [GAME.id], front: 0 };
  return { cards, front: Math.max(0, cards.findIndex((id) => !days[id]!.over)) };
}
