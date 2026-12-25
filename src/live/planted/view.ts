// The Planted match as one seat may see it (docs/milestones/M36-36b-match.md, "What a page is never told"): built up from
// what may be shown, never the state with things taken out, so a new field stays hidden until someone adds it here.
import { PLANTED_FEATURED, PLANTED_MAX_CHARS } from "@/config/tunables";
import type { Clippings } from "./clippings";
import { beatsNow, canKudos, givenTo, groupNow, groupOf, isIn, marksOn, needOf, playerOf, readersNow, tapsOf, type Match } from "./match";
import { bestWriters, giverOf, rivalBonus, takerOf } from "./rules";
import type { Clipping, Featured, Part, PlantedView } from "./state";

// A group's clipping: its story with a gap for each of its players in turn, and no gap for a third who isn't there.
// text: what to show in a player's gap.
export function clippingOf(match: Match, clippings: Clippings, group: number[], text: (writer: number) => string | null): Clipping {
  const { head, body } = clippings.get(match.r.passages[match.r.groups.indexOf(group)])!;
  const parts: Part[] = [];
  body.split(/\s*\{([ABC])\}\s*/).forEach((piece, i) => {
    if (i % 2 === 0) {
      const last = parts[parts.length - 1];
      if (!piece) return;
      if (last && !("writer" in last)) last.text += " " + piece;
      else parts.push({ text: piece });
      return;
    }
    const writer = group["ABC".indexOf(piece)];
    if (writer !== undefined) parts.push({ writer, text: text(writer) });
  });
  return { head, parts };
}

// What the state alone tells: the names, who is here and the clock are the room's (src/live/matches.ts).
export type StateView = Omit<PlantedView, "left" | "players"> & { players: { id: number; score: number; in: boolean }[] };

// The sentences that fooled the biggest share of their readers, the earlier first among equals; none that fooled nobody.
function featured(match: Match): Featured[] {
  return match.featured
    .filter((f) => f.fooled > 0)
    .sort((a, b) => b.fooled / b.readers - a.fooled / a.readers)
    .slice(0, PLANTED_FEATURED);
}

// viewer: a player's ID, or anyone else's for someone watching. clippings: the round's.
export function viewFor(match: Match, viewer: number, clippings: Clippings): StateView {
  const { r, phase } = match;
  const me = playerOf(match, viewer);
  const reading = phase === "guess" || phase === "review";
  const pasted = (group: number[]) => clippingOf(match, clippings, group, (writer) => r.plays[writer].text);
  const writer = phase === "review" ? groupNow(match)[r.sentence] : null;
  const mine = (): NonNullable<StateView["mine"]> => {
    const group = groupOf(match, viewer);
    const clean = r.clean === viewer;
    const given = match.round === 1 && !clean ? givenTo(match, viewer) : null;
    const to = takerOf(group, viewer);
    return {
      give: phase === "give" ? { to, offer: r.offers[to], gave: viewer in r.gave } : null,
      write:
        phase === "write"
          ? {
              clipping: clippingOf(match, clippings, group, () => null),
              clean,
              offer: clean ? [] : given ? [given] : r.offers[viewer],
              need: needOf(match, viewer),
              giver: given ? giverOf(group, viewer) : null,
              maxChars: PLANTED_MAX_CHARS[match.round],
              written: r.plays[viewer]?.text ?? null,
            }
          : null,
      marks: phase === "guess" ? Object.fromEntries(Object.entries(r.marks[viewer] ?? {}).filter(([w]) => groupNow(match).includes(Number(w)))) : {},
      locked: phase === "guess" && r.locked.includes(viewer),
      kudos: r.kudos[viewer] ?? null,
      canKudos: canKudos(match, viewer),
    };
  };
  return {
    game: "planted",
    step: match.step,
    phase,
    settings: match.settings,
    players: match.players.map(({ id, score }) => ({ id, score, in: isIn(match, id) })),
    round: match.round,
    clipping: reading ? r.at : 0,
    clippings: r.groups.length,
    guess:
      phase === "guess"
        ? {
            clipping: pasted(groupNow(match)),
            readers: readersNow(match),
            calling: Object.fromEntries(
              groupNow(match).map((w) => [w, readersNow(match).filter((q) => r.marks[q]?.[w]?.type === "nonsense")]),
            ),
            canClean: match.round > 0,
            taps: tapsOf(match),
          }
        : null,
    review:
      writer === null
        ? null
        : {
            clipping: pasted(groupNow(match)),
            writer,
            text: r.plays[writer].text,
            codes: r.plays[writer].codes,
            clean: r.plays[writer].clean,
            thrown: r.scored[writer].thrown,
            marks: marksOn(match, writer),
            from: r.scored[writer].from,
            got: r.scored[writer].got,
            beats: beatsNow(match),
            sentence: r.sentence,
            sentences: groupNow(match).length,
            rival: r.sentence === groupNow(match).length - 1 ? rivalBonus(groupNow(match), r.scored) : null,
          },
    board: phase === "board" ? r.gain : null,
    mine: me ? mine() : null,
    end:
      phase === "end"
        ? {
            kudos: Object.fromEntries(match.players.map((p) => [p.id, p.kudos])),
            best: bestWriters(match.players),
            featured: featured(match),
          }
        : null,
  };
}
