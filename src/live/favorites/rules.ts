// Favorites' card rules (docs/milestones/M33-favorites-live-game.md, "Rules of the cards"), on ranks alone: what wins a
// trick, what it pays, and when a Stack stands. No server imports: the page uses the same rules to show a result.
import {
  FAVORITES_STACK_MIN,
  FAVORITES_STACK_PAY,
  FAVORITES_STACK_REVEAL_MS,
  FAVORITES_TRICKS,
} from "@/config/tunables";

// 1 to 5 as its writer ranked it, or 6, the one they hate.
export type Rank = 1 | 2 | 3 | 4 | 5 | 6; // docs/milestones/M33-favorites-live-game.md, Numbers: 5 + 1
export const HATED = 6; // docs/milestones/M33-favorites-live-game.md, Numbers: 5 + 1
const MIDDLE = 3; // docs/milestones/M33-favorites-live-game.md, "Rules of the cards": closest to 3 wins

export const OBJECTIVES = ["middle", "worst", "odd", "pairs"] as const;
export type Objective = (typeof OBJECTIVES)[number];
// Round 1 is always best rank; round 2 is an objective.
export type TrickKind = "best" | Objective;

// How a round is played: Pairs is half the tricks of two cards each, worth twice as much.
export function roundPlan(round: 0 | 1, kind: TrickKind): { tricks: number; need: 1 | 2; value: number } {
  const value = round + 1;
  return kind === "pairs" ? { tricks: FAVORITES_TRICKS / 2, need: 2, value: value * 2 } : { tricks: FAVORITES_TRICKS, need: 1, value };
}

// Which plays win, by their place in the list. Everyone tied for the best wins; Odd one out, or Pairs, may have no winner.
// ranks: each play's one card, or two in Pairs.
export function trickWinners(ranks: Rank[][], kind: TrickKind): number[] {
  const all = ranks.map((_, i) => i);
  if (kind === "pairs") return all.filter((i) => ranks[i][0] === ranks[i][1]);
  const laid = ranks.map(([rank]) => rank);
  const lowest = (among: number[], score: (rank: Rank) => number) => {
    const best = Math.min(...among.map((i) => score(laid[i])));
    return among.filter((i) => score(laid[i]) === best);
  };
  switch (kind) {
    case "middle":
      return lowest(all, (rank) => (rank === HATED ? Infinity : Math.abs(rank - MIDDLE)));
    case "worst":
      return lowest(all, (rank) => -rank);
    case "odd":
      return lowest(all.filter((i) => laid.filter((rank) => rank === laid[i]).length === 1), (rank) => rank);
    case "best":
      return laid.includes(HATED) && laid.includes(1) ? all.filter((i) => laid[i] === HATED) : lowest(all, (rank) => rank);
  }
}

// What each play scores: a win the trick's value, doubled if Double was called; a wrong Double loses the value.
export function scoreTrick(plays: { ranks: Rank[]; double: boolean }[], kind: TrickKind, value: number): { won: boolean; points: number }[] {
  const winners = trickWinners(plays.map((p) => p.ranks), kind);
  return plays.map(({ double }, i) => {
    const won = winners.includes(i);
    if (won) return { won, points: double ? value * 2 : value };
    return { won, points: double ? -value : 0 };
  });
}

// The first card out of order in a stack, or null if it stands: each rank equal to or worse than the one before.
export function stackFall(ranks: Rank[]): number | null {
  const at = ranks.findIndex((rank, i) => i > 0 && rank < ranks[i - 1]);
  return at < 0 ? null : at;
}

export const stackPoints = (ranks: Rank[], final: keyof typeof FAVORITES_STACK_PAY): number =>
  stackFall(ranks) === null ? FAVORITES_STACK_PAY[final][ranks.length - FAVORITES_STACK_MIN] : 0;

// How long the Stack's reveal takes: it turns one card of every standing stack at a time, until none is left to turn.
export function stackRevealMs(stacks: Rank[][]): number {
  const { before, card, more, turn, settle, after } = FAVORITES_STACK_REVEAL_MS;
  // Each stack's last turn: where it falls, or its last card.
  const ends = stacks.map((ranks) => stackFall(ranks) ?? ranks.length - 1);
  let ms = before + after;
  for (let k = 0; k <= Math.max(...ends); k++) ms += card + k * more + turn + (ends.includes(k) ? settle : 0);
  return ms;
}
