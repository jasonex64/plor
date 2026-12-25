// The match as one seat may see it (docs/milestones/M33-33c-match.md, "What a page is never told"): built up from what may
// be shown, never the state with things taken out, so a new field stays hidden until someone adds it here.
import { isIn, kindOf, movesOf, orderOf, playerOf, turnOf, type Match } from "./match";
import { stackFall } from "./rules";
import type { HandCard, MatchView, Shown, ShownCard } from "./state";

const hidden = ({ id, writer, category, text }: ShownCard): HandCard => ({ id, writer, category, text });

// A stack's cards as its reveal turns them: none after the one that makes it fall.
function turned(cards: ShownCard[]): Shown["cards"] {
  const fall = stackFall(cards.map((c) => c.rank));
  return cards.map((c, i) => (fall !== null && i > fall ? { ...c, rank: null } : c));
}

// What the state alone tells: the names, who is here and the clock are the room's (src/live/matches.ts).
export type StateView = Omit<MatchView, "left" | "players"> & { players: { id: number; score: number; in: boolean }[] };

// viewer: a player's ID, or anyone else's for someone watching.
export function viewFor(match: Match, viewer: number): StateView {
  const me = playerOf(match, viewer);
  return {
    step: match.step,
    phase: match.phase,
    settings: match.settings,
    players: match.players.map(({ id, score }) => ({ id, score, in: isIn(match, id) })),
    round: match.round,
    trick: match.trick,
    kind: kindOf(match),
    objective: match.phase === "objective" ? { picker: match.picker!, offer: match.offer! } : null,
    laying:
      match.phase === "trick"
        ? { order: orderOf(match), turn: turnOf(match), laid: match.laid.map(({ player, cards, double }) => ({ player, cards: cards.map(hidden), double })) }
        : null,
    shown: match.phase === "stackReveal" ? match.shown!.map((s) => ({ ...s, cards: turned(s.cards) })) : match.shown,
    mine: me
      ? {
          hand: me.hand.map(hidden),
          canDouble: match.settings.double === "on" && !me.doubled[match.round],
          offers: match.phase === "pick" ? me.offers : null,
          categories: match.phase === "answer" ? me.picked : null,
          moves: movesOf(match, viewer),
        }
      : null,
    end: match.phase === "end" ? { lists: match.players.map(({ id, lists }) => ({ player: id, lists })), best: bestRead(match) } : null,
  };
}

// Who won most with one other player's cards.
function bestRead(match: Match): NonNullable<MatchView["end"]>["best"] {
  const reads = match.players.flatMap((p) => Object.entries(p.reads).map(([writer, won]) => ({ reader: p.id, writer: Number(writer), won })));
  return reads.reduce<(typeof reads)[number] | null>((best, read) => (best && best.won >= read.won ? best : read), null);
}
