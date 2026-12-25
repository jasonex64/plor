// The Favorites match as a pure function (docs/milestones/M33-33c-match.md, "How it runs", 1): a state and a move give the
// next state. No database, clock or network; all chance is drawn from the seed (chance.ts). The rules are
// docs/milestones/M33-favorites-live-game.md's. Whoever calls it decides when a step closes (src/live/matches.ts).
import {
  FAVORITES_GRACE_MS,
  FAVORITES_HAND,
  FAVORITES_LISTS,
  FAVORITES_OPENING,
  FAVORITES_REST,
  FAVORITES_ROUND_2_DRAW,
  FAVORITES_STACK_MIN,
  FAVORITES_STEP_MS,
  FAVORITES_SWAP_MAX,
  FAVORITES_TIMER,
  FAVORITES_TRICK_REVEAL_MS,
} from "@/config/tunables";
import { AppError } from "@/lib/http";
import { STATUS } from "@/lib/status";
import { Chance } from "./chance";
import { HATED, OBJECTIVES, roundPlan, scoreTrick, stackFall, stackPoints, stackRevealMs, type Objective, type Rank, type TrickKind } from "./rules";
import type { List, Move, Offer, Phase, Settings, Shown, ShownCard } from "./state";

// Goes up when the state's shape changes: a match stored in an older shape can't go on (matches.ts).
export const MATCH_VERSION = 1;
export const RAN_OUT = "ran out of time"; // docs/milestones/M33-favorites-live-game.md, Assumptions

type Player = {
  id: number;
  score: number;
  doubled: [boolean, boolean];
  hand: ShownCard[];
  // The two cards drawn before round 2, and the rest of the pile, in the order everyone shares.
  draw: ShownCard[];
  rest: ShownCard[];
  // Tricks won with each writer's cards.
  reads: Record<string, number>;
  written: string[];
  offers: Offer[][];
  picked: string[];
  lists: List[];
};

// A play with its result, every rank known.
type Played = Omit<Shown, "cards"> & { cards: ShownCard[] };

export type Match = {
  version: number;
  settings: Settings;
  step: number;
  phase: Phase;
  players: Player[];
  round: 0 | 1;
  trick: number;
  objective: Objective | null;
  offer: Objective[] | null;
  picker: number | null;
  // Which seat lays first in a trick, one further on each trick, and what is laid in it so far.
  starts: number;
  laid: { player: number; cards: ShownCard[]; double: boolean }[];
  shown: Played[] | null;
  // This step's moves by player ID.
  moves: Record<string, Move[]>;
  // The database categories not offered yet, in the order they will be, and those offered.
  categories: string[];
  offered: string[];
  drawn: number;
};

const refuse = (detail: string) => new AppError("bad_request", STATUS.badRequest, detail);
export const sameText = (text: string) => text.toLowerCase();

// fresh, seen: the database's categories this room hasn't been offered before, and those it has, which are used last.
export function startMatch(seed: string, ids: number[], fresh: string[], seen: string[], settings: Settings): Match {
  const chance = new Chance(seed, 0);
  const categories = [...chance.shuffle(fresh), ...chance.shuffle(seen)];
  const players = ids.map((id): Player => ({ id, score: 0, doubled: [false, false], hand: [], draw: [], rest: [], reads: {}, written: [], offers: [], picked: [], lists: [] }));
  const match: Match = {
    version: MATCH_VERSION,
    settings,
    step: 1,
    phase: "write",
    players,
    round: 0,
    trick: 0,
    objective: null,
    offer: null,
    picker: null,
    starts: 0,
    laid: [],
    shown: null,
    moves: {},
    categories,
    offered: [],
    drawn: chance.drawn,
  };
  if (settings.categories === "plor") {
    for (const p of players) p.offers = Array.from({ length: FAVORITES_LISTS }, () => [takeCategory(match), takeCategory(match)]);
    match.phase = "pick";
  }
  return match;
}

export const kindOf = (match: Match): TrickKind | null => (match.round === 0 ? "best" : match.objective);
const planOf = (match: Match) => roundPlan(match.round, kindOf(match)!);

export const playerOf = (match: Match, id: number): Player | undefined => match.players.find((p) => p.id === id);
// The players in the order they lay in this trick, round the ring, and the one whose turn it is.
export const orderOf = ({ players, starts }: Match): number[] => players.map((_, i) => players[(starts + i) % players.length].id);
export const turnOf = (match: Match): number => orderOf(match)[match.laid.length];
// Whether a step is one player's, and someone else's: a pick of the objective, a turn.
const isAnothers = (match: Match, id: number): boolean =>
  (match.phase === "objective" && match.picker !== id) || (match.phase === "trick" && turnOf(match) !== id);
export const movesOf = (match: Match, id: number): Move[] => match.moves[id] ?? [];

// Whether a player has nothing left to do in this step.
export function isIn(match: Match, id: number): boolean {
  if (match.phase === "end" || isAnothers(match, id)) return true;
  return movesOf(match, id).length === (match.phase === "pick" ? FAVORITES_LISTS : 1);
}

// How long this step runs before the server closes it, or null for the end. The clock a player sees ends the grace sooner.
export function stepMs(match: Match): { ms: number; grace: number } | null {
  if (match.phase === "end") return null;
  if (match.phase === "stackReveal") return { ms: stackRevealMs(match.shown!.map((s) => s.cards.map((c) => c.rank))), grace: 0 };
  if (match.phase === "reveal") {
    const { before, card, after } = FAVORITES_TRICK_REVEAL_MS;
    return { ms: before + match.players.length * card + after, grace: 0 };
  }
  const watched = match.phase === "deal" || match.phase === "landing";
  const ms = FAVORITES_STEP_MS[match.phase];
  return watched ? { ms, grace: 0 } : { ms: Math.round(ms * FAVORITES_TIMER[match.settings.timer]), grace: FAVORITES_GRACE_MS };
}

const DOES: Record<Phase, Move["do"] | null> = {
  write: "write",
  pick: "pick",
  answer: "answer",
  deal: "next",
  trick: "play",
  reveal: "next",
  objective: "objective",
  landing: "next",
  swap: "swap",
  stack: "stack",
  stackReveal: "next",
  end: null,
};

// A player's move, or null when it changes nothing: a second one for the same place, or one that isn't theirs to make now.
// One no page would send (a card not in the hand) is refused.
export function move(match: Match, id: number, made: Move): Match | null {
  const player = playerOf(match, id);
  if (!player || DOES[match.phase] !== made.do) return null;
  if (isAnothers(match, id)) return null;
  const before = movesOf(match, id);
  if (made.do === "pick" ? before.some((m) => m.do === "pick" && m.n === made.n) : before.length > 0) return null;
  if ("cards" in made) {
    const { cards } = made;
    if (new Set(cards).size !== cards.length || !cards.every((card) => player.hand.some((c) => c.id === card))) throw refuse("a card not in the hand");
    if (made.do === "play" && cards.length !== planOf(match).need) throw refuse("not the trick's number of cards");
    if (made.do === "play" && made.double && (match.settings.double === "off" || player.doubled[match.round])) throw refuse("no Double to call");
    if (made.do === "swap" && cards.length > FAVORITES_SWAP_MAX) throw refuse("too many cards to swap");
    if (made.do === "stack" && cards.length < FAVORITES_STACK_MIN) throw refuse("too few cards for a stack");
  }
  return { ...match, moves: { ...match.moves, [id]: [...before, made] } };
}

// Closes the step: plays for whoever isn't in, does what the step decides, and opens the next one.
export function close(seed: string, old: Match): Match {
  const match = structuredClone(old);
  const chance = new Chance(seed, match.drawn);
  CLOSES[match.phase](match, chance);
  match.step++;
  match.moves = {};
  match.drawn = chance.drawn;
  return match;
}

const only = <D extends Move["do"]>(match: Match, player: Player, does: D) =>
  movesOf(match, player.id).filter((m): m is Extract<Move, { do: D }> => m.do === does);
const takeCategory = (match: Match): Offer => {
  const text = match.categories.shift();
  if (text === undefined) throw new Error("out of database categories");
  match.offered.push(text);
  return { text, from: "plor" };
};
const some = (chance: Chance, cards: ShownCard[], n: number) => chance.shuffle(cards).slice(0, n).map((c) => c.id);

// Hands keep no trace of what came when: a new card goes in at a random place.
function deal(chance: Chance, player: Player, cards: ShownCard[]): void {
  for (const card of cards) player.hand.splice(chance.below(player.hand.length + 1), 0, card);
}

function toTrick(match: Match): void {
  match.phase = "trick";
  match.laid = [];
  match.shown = null;
}

const nothing = () => {
  throw new Error("the end has no next step");
};

const CLOSES: Record<Phase, (match: Match, chance: Chance) => void> = {
  // Each written category goes to one other player: a player's nth all move the same number of seats, so nobody is shown
  // their own. A blank one is replaced from the database, whose own offers never repeat a written one.
  write(match, chance) {
    const { players } = match;
    for (const p of players) p.written = only(match, p, "write")[0]?.categories ?? Array<string>(FAVORITES_LISTS).fill("");
    const written = new Set(players.flatMap((p) => p.written.map(sameText)));
    match.categories = match.categories.filter((c) => !written.has(sameText(c)));
    for (let n = 0; n < FAVORITES_LISTS; n++) {
      const shift = 1 + chance.below(players.length - 1);
      players.forEach((writer, i) => {
        const text = writer.written[n];
        players[(i + shift) % players.length].offers.push([takeCategory(match), text === "" ? { ...takeCategory(match), from: "player" } : { text, from: "player" }]);
      });
    }
    match.phase = "pick";
  },

  pick(match, chance) {
    for (const p of match.players) {
      const picks = only(match, p, "pick");
      p.picked = p.offers.map((offer, n) => offer[picks.find((m) => m.n === n)?.which ?? chance.below(offer.length)].text);
    }
    match.phase = "answer";
  },

  // The even deal: everyone wrote FAVORITES_LISTS cards of each rank and is dealt as many, none their own. Each list's
  // cards of one rank all move the same number of seats.
  answer(match, chance) {
    const { players } = match;
    for (const p of players) {
      const typed = only(match, p, "answer")[0]?.lists;
      p.lists = p.picked.map((category, n) => ({
        category,
        items: Array.from({ length: HATED }, (_, i) => typed?.[n][i] || RAN_OUT),
      }));
    }
    const got = players.map(() => new Map<Rank, ShownCard[]>());
    for (let n = 0; n < FAVORITES_LISTS; n++) {
      for (let r = 1; r <= HATED; r++) {
        const rank = r as Rank;
        const shift = 1 + chance.below(players.length - 1);
        players.forEach((writer, i) => {
          const { category, items } = writer.lists[n];
          const pile = got[(i + shift) % players.length];
          pile.set(rank, [...(pile.get(rank) ?? []), { id: chance.id(), writer: writer.id, category, text: items[rank - 1], rank }]);
        });
      }
    }
    const order = chance.shuffle(FAVORITES_REST);
    players.forEach((p, i) => {
      for (const [rank, cards] of got[i]) got[i].set(rank, chance.shuffle(cards));
      const take = (ranks: readonly Rank[]) => ranks.map((rank) => got[i].get(rank)!.pop()!);
      p.hand = chance.shuffle(take(FAVORITES_OPENING));
      p.draw = take(FAVORITES_ROUND_2_DRAW);
      p.rest = take(order);
    });
    match.starts = chance.below(players.length);
    match.phase = "deal";
  },

  deal: toTrick,

  // One player's turn; after the last one's, every rank turns up.
  trick(match, chance) {
    const { need, value } = planOf(match);
    const p = playerOf(match, turnOf(match))!;
    const { cards: ids, double } = only(match, p, "play")[0] ?? { cards: some(chance, p.hand, need), double: false };
    const cards = ids.map((id) => p.hand.find((c) => c.id === id)!);
    p.hand = p.hand.filter((c) => !cards.includes(c));
    if (double) p.doubled[match.round] = true;
    match.laid.push({ player: p.id, cards, double });
    if (match.laid.length < match.players.length) return;
    const results = scoreTrick(match.laid.map((l) => ({ ranks: l.cards.map((c) => c.rank), double: l.double })), kindOf(match)!, value);
    match.shown = match.laid.map((laid, i) => ({ ...laid, ...results[i] }));
    match.laid = [];
    match.starts = (match.starts + 1) % match.players.length;
    score(match);
    match.phase = "reveal";
  },

  // After round 1's last trick round 2's objective is set: as the host's setting has it, the last-placed player picks from
  // two, chance does, or the host has. After round 2's, everyone swaps for the final, if there is one.
  reveal(match, chance) {
    match.trick++;
    if (match.trick < planOf(match).tricks) return toTrick(match);
    match.shown = null;
    if (match.round === 1) {
      match.phase = match.settings.final === "off" ? "end" : "swap";
      return;
    }
    match.round = 1;
    match.trick = 0;
    const { round2 } = match.settings;
    if (round2 !== "last") {
      match.objective = round2 === "random" ? chance.shuffle(OBJECTIVES)[0] : round2;
      match.phase = "landing";
      return;
    }
    const low = Math.min(...match.players.map((p) => p.score));
    const last = match.players.filter((p) => p.score === low);
    match.picker = last[chance.below(last.length)].id;
    match.offer = chance.shuffle(OBJECTIVES).slice(0, 2);
    match.phase = "objective";
  },

  // Out of time, the first is taken.
  objective(match) {
    const picker = playerOf(match, match.picker!)!;
    match.objective = match.offer![only(match, picker, "objective")[0]?.which ?? 0];
    match.phase = "landing";
  },

  // Round 2's objective lands before its swap; the final's, once round 2 has been played.
  landing(match) {
    match.phase = match.trick === 0 ? "swap" : "stack";
  },

  swap(match, chance) {
    const beforeRound2 = match.trick === 0;
    for (const p of match.players) {
      const out = only(match, p, "swap")[0]?.cards ?? [];
      p.hand = p.hand.filter((c) => !out.includes(c.id));
      deal(chance, p, p.rest.splice(0, out.length));
      const pile = beforeRound2 ? p.draw : p.rest;
      deal(chance, p, pile.splice(0, FAVORITES_HAND[beforeRound2 ? 1 : 2] - p.hand.length));
    }
    if (beforeRound2) toTrick(match);
    else match.phase = "landing";
  },

  stack(match, chance) {
    const { final } = match.settings;
    if (final === "off") throw new Error("a match without a final has no stack");
    match.shown = match.players.map((p) => {
      const ids = only(match, p, "stack")[0]?.cards ?? some(chance, p.hand, FAVORITES_STACK_MIN);
      const cards = ids.map((id) => p.hand.find((c) => c.id === id)!);
      p.hand = p.hand.filter((c) => !cards.includes(c));
      const ranks = cards.map((c) => c.rank);
      return { player: p.id, cards, double: false, won: stackFall(ranks) === null, points: stackPoints(ranks, final) };
    });
    score(match);
    match.phase = "stackReveal";
  },

  stackReveal(match) {
    match.phase = "end";
  },

  end: nothing,
};

function score(match: Match): void {
  for (const { player, cards, won, points } of match.shown!) {
    const p = playerOf(match, player)!;
    p.score += points;
    if (won) for (const writer of new Set(cards.map((c) => c.writer))) p.reads[writer] = (p.reads[writer] ?? 0) + 1;
  }
}
