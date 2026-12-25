// What the match's page and its routes say to each other (docs/milestones/M33-33c-match.md): a move, and the match as one
// seat may see it. No server imports, so both sides use it.
import { OBJECTIVES, type Objective, type Rank, type TrickKind } from "./rules";

// What the host may choose in the lobby (docs/milestones/M33-33c-match.md, Host settings), each with its choices. A match
// keeps those it was started with.
export const SETTINGS = {
  // How long the steps players act in run.
  timer: ["slow", "normal", "fast"],
  double: ["on", "off"],
  // Who or what sets round 2's objective: the last-placed player, chance, or the host, now.
  round2: ["last", "random", ...OBJECTIVES],
  // What the Stack pays; off ends the match after round 2.
  final: ["big", "small", "off"],
  // Where categories come from: half of them the players', or all Plor's, which skips writing them.
  categories: ["mix", "plor"],
} as const;
export type Settings = { [K in keyof typeof SETTINGS]: (typeof SETTINGS)[K][number] };
export const DEFAULT_SETTINGS: Settings = { timer: "normal", double: "on", round2: "last", final: "big", categories: "mix" };

// What a player does in a step. next: they have seen a reveal and are ready to go on.
export type Move =
  | { do: "write"; categories: string[] }
  | { do: "pick"; n: number; which: 0 | 1 }
  | { do: "answer"; lists: string[][] }
  | { do: "play"; cards: string[]; double: boolean }
  | { do: "objective"; which: 0 | 1 }
  | { do: "swap"; cards: string[] }
  | { do: "stack"; cards: string[] }
  | { do: "next" };

// The steps, in order: write, pick, answer, deal (round 1's opening card), four tricks, each a step for every
// player's turn and one for the reveal, the
// objective, its landing, a swap, round 2's tricks, a swap, the final's landing, the stack, its reveal, the end. The host's
// settings can leave out write, objective, and everything from round 2's last reveal to the end.
export type Phase = "write" | "pick" | "answer" | "deal" | "trick" | "reveal" | "objective" | "landing" | "swap" | "stack" | "stackReveal" | "end";

// A card as a hand shows it: never its rank.
export type HandCard = { id: string; writer: number; category: string; text: string };
export type ShownCard = HandCard & { rank: Rank };

export type Offer = { text: string; from: "plor" | "player" };
// What a player has laid in a trick still going on: everyone reads the cards, nobody their ranks.
export type Laid = { player: number; cards: HandCard[]; double: boolean };
// points are in the players' scores from the start of the reveal. A stack's cards after the one that makes it fall are
// never turned: their rank is null.
export type Shown = { player: number; cards: (HandCard & { rank: Rank | null })[]; double: boolean; won: boolean; points: number };
export type List = { category: string; items: string[] };

export type MatchPlayer = {
  id: number;
  name: string;
  colour: number | null;
  // Not in the room now: left, removed, or not heard from. The server plays for them.
  away: boolean;
  score: number;
  // Done with this step.
  in: boolean;
};

export type MatchView = {
  // Which step this is: a move names it.
  step: number;
  phase: Phase;
  settings: Settings;
  // Milliseconds left on the clock a player sees, or null at the end, which has none.
  left: number | null;
  players: MatchPlayer[];
  round: 0 | 1;
  trick: number;
  // What the round is played for: round 2's is null until it is picked.
  kind: TrickKind | null;
  // The two objectives and who picks, while they do.
  objective: { picker: number; offer: Objective[] } | null;
  // The trick going on: the players in the order of their turns, whose turn it is, and what is laid; null in other steps.
  laying: { order: number[]; turn: number; laid: Laid[] } | null;
  // The last trick's plays in the order they were laid, or the stacks, from their flip until the next step.
  shown: Shown[] | null;
  // A player's own side; null for someone watching.
  mine: {
    hand: HandCard[];
    canDouble: boolean;
    // What they are asked in the steps before the cards.
    offers: Offer[][] | null;
    categories: string[] | null;
    // Their moves in this step, so a page that comes back shows them.
    moves: Move[];
  } | null;
  // At the end: everyone's real lists, best first, and who read whom best.
  end: { lists: { player: number; lists: List[] }[]; best: { reader: number; writer: number; won: number } | null } | null;
};
