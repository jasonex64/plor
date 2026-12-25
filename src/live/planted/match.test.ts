// Whole matches of the Planted engine (docs/milestones/M36-36b-match.md, Acceptance criteria): that they end, replay, pay
// what the rules say, and that no seat's view holds what it may not. The rules alone are in rules.test.ts.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { LIVE_SEATS, PLANTED_CUSTOM_LETTERS, PLANTED_CUSTOM_VALUE, PLANTED_MIN_PLAYERS, PLANTED_PAY, PLANTED_VALUES } from "@/config/tunables";
import { normalize } from "@/content/puzzle";
import { isListed } from "@/game/misses";
import { BANK, CLEAN_FILLS, fill, FILLS, PASSAGES } from "./content";
import { close, givenTo, groupNow, groupOf, isIn, move, needOf, readersNow, startMatch, stepMs, tapsOf, type Match } from "./match";
import { customProblem, giverOf, matches, problem, wordsOf, type Mark } from "./rules";
import { DEFAULT_SETTINGS, type Move } from "./state";
import { viewFor } from "./view";

const SEEDS = 60;
const WATCHER = 999;
const seedOf = (n: number) => createHash("sha256").update(`planted ${n}`).digest("hex");
const idsOf = (size: number) => Array.from({ length: size }, (_, i) => 11 + i * 7);
const sizes = Array.from({ length: LIVE_SEATS - PLANTED_MIN_PLAYERS + 1 }, (_, i) => PLANTED_MIN_PLAYERS + i);

// A small generator of its own, so the players' choices don't lean on the engine's chance.
function dice(seed: number) {
  let a = seed * 2654435761;
  return (n: number) => {
    a = (Math.imul(a ^ (a >>> 15), 2246822519) + 0x6d2b79f5) >>> 0;
    return (a >>> 8) % n;
  };
}

// A legal move of a player who picks at random, or null when the step asks nothing of them or they let the time run out.
function anyMove(match: Match, id: number, roll: (n: number) => number): Move | null {
  const { r } = match;
  if (isIn(match, id) || roll(7) === 0) return null;
  switch (match.phase) {
    case "give":
      return roll(3) ? { do: "give", which: roll(3) } : { do: "give", word: ["spatula", "Trombone", "gravy"][roll(3)] };
    case "write": {
      const words = [0, 1, 2].sort(() => roll(3) - 1).slice(0, needOf(match, id));
      const codes = r.clean === id ? [] : match.round === 1 ? [givenTo(match, id)!.w] : words.map((i) => r.offers[id][i].w);
      return { do: "write", words, text: `Player ${id} saw ${codes.map((c) => `the ${c}s`).join(" and ") || "nothing odd"} by the old town gate.` };
    }
    case "guess": {
      const marks: Record<string, Mark> = {};
      for (const writer of groupNow(match)) {
        const count = wordsOf(r.plays[writer].text).length;
        const kind = roll(8);
        if (kind === 0) continue;
        if (kind === 1) marks[writer] = { type: "nonsense" };
        else if (kind === 2 && match.round > 0) marks[writer] = { type: "clean" };
        else marks[writer] = { type: "tap", taps: [...new Set(Array.from({ length: tapsOf(match) }, () => roll(count)))] };
      }
      return { do: "guess", marks, lock: roll(5) > 0 };
    }
    default:
      return null;
  }
}

// Plays a match to its end with players who pick at random and sometimes run out of time. each: called with every state.
function play(size: number, n: number, each: (match: Match) => void = () => {}): Match {
  const seed = seedOf(n);
  const roll = dice(n + size * 1000);
  let match = startMatch(seed, idsOf(size), DEFAULT_SETTINGS);
  for (let steps = 0; match.phase !== "end"; steps++) {
    if (steps > 200) throw new Error("the match doesn't end");
    each(match);
    for (const { id } of match.players) {
      const made = anyMove(match, id, roll);
      if (made) match = move(match, id, made) ?? match;
      if (match.phase === "guess" && roll(3) === 0) {
        const to = match.players[roll(size)].id;
        if (to !== id && match.r.groups.slice(0, match.r.at + 1).flat().includes(to)) match = move(match, id, { do: "kudos", to })!;
      }
    }
    each(match);
    match = close(seed, match);
  }
  each(match);
  return match;
}

describe("content", () => {
  it("every clipping has its three gaps once each, in order, and reads whole without the third", () => {
    for (const { head, body } of PASSAGES) {
      expect(body.match(/\{[A-Z]\}/g), head).toEqual(["{A}", "{B}", "{C}"]);
      expect(body.replace(/\s*\{C\}\s*/, " "), head).not.toMatch(/\s{2}|^\s|\s$/);
    }
    expect(new Set(PASSAGES.map((p) => p.head)).size).toBe(PASSAGES.length);
  });

  it("every word is one plain word, on no list, and no word is another with an ending", () => {
    const all = BANK.flat();
    expect(BANK).toHaveLength(PLANTED_VALUES.length);
    expect(new Set(all).size).toBe(all.length);
    for (const w of all) {
      expect(customProblem(w), w).toBeNull();
      expect(w, w).toBe(w.toLowerCase());
      expect(isListed(normalize(w)), w).toBe(false);
      expect(all.filter((other) => other !== w && matches(w, other)), w).toEqual([]);
    }
    // Enough for 8 players in a round without a repeat.
    for (const tier of BANK) expect(tier.length).toBeGreaterThanOrEqual(LIVE_SEATS);
    expect(PASSAGES.length).toBeGreaterThanOrEqual((LIVE_SEATS / 2) * 3);
  });

  it("every line the server writes for a late player is a sentence the rules take, with any words it may have to hold", () => {
    const longest = "x".repeat(PLANTED_CUSTOM_LETTERS[1]);
    expect(new Set([...FILLS, ...CLEAN_FILLS]).size).toBe(FILLS.length + CLEAN_FILLS.length);
    for (let n = 0; n < FILLS.length; n++) {
      expect(FILLS[n].split("{w}"), FILLS[n]).toHaveLength(2);
      // Every word of the bank in a plain round; a typed word of the greatest length in the hand-picked one; two in the last.
      for (const w of BANK.flat()) expect(problem(fill([w], n), [w], 0), fill([w], n)).toBeNull();
      expect(problem(fill([longest], n), [longest], 1)).toBeNull();
      const [a, b] = [...BANK.flat()].sort((x, y) => y.length - x.length);
      expect(problem(fill([a, b], n), [a, b], 2), fill([a, b], n)).toBeNull();
    }
    for (let n = 0; n < CLEAN_FILLS.length; n++) for (const round of [1, 2] as const) expect(problem(fill([], n), [], round), CLEAN_FILLS[n]).toBeNull();
    // Two words read as well as one.
    expect(fill(["walrus", "kazoo"], 0)).toBe("Nobody said walrus and kazoo out loud, not even once.");
    // The same number gives the same line: a match replays from its seed.
    expect(fill(["kazoo"], 3)).toBe(fill(["kazoo"], 3 + FILLS.length));
  });
});

describe("a match", () => {
  // Hundreds of whole matches: over vitest's 5 s on a slow machine.
  it("ends at every size, with random players and with nobody playing at all", { timeout: 60_000 }, () => {
    for (const size of sizes) {
      for (let n = 0; n < SEEDS; n++) expect(play(size, n).phase).toBe("end");
      let idle = startMatch(seedOf(size), idsOf(size), DEFAULT_SETTINGS);
      while (idle.phase !== "end") idle = close(seedOf(size), idle);
      // A sentence the server wrote pays its writer nothing, and nobody guessed: everyone ends on nothing.
      expect(idle.players.every((p) => p.score === 0)).toBe(true);
      expect(idle.featured).toEqual([]);
      expect(Object.values(idle.r.plays).every((p) => p.auto)).toBe(true);
    }
  });

  it("starts with the clippings its room hasn't read, and takes the read ones only when the others run out", () => {
    const all = PASSAGES.map((_, i) => i);
    let shown: number[] = [];
    // Eight matches of eight players are 96 clippings: each once.
    for (let n = 0; n < 8; n++) {
      let match = startMatch(seedOf(n), idsOf(8), DEFAULT_SETTINGS, shown);
      while (match.phase !== "end") match = close(seedOf(n), match);
      expect(match.used).toHaveLength(12);
      expect(match.used!.filter((i) => shown.includes(i))).toEqual([]);
      shown = [...shown, ...match.used!];
    }
    expect([...shown].sort((a, b) => a - b)).toEqual(all);
    // With one left unread, a match takes it first and then starts over.
    const last = startMatch(seedOf(9), idsOf(4), DEFAULT_SETTINGS, all.slice(1));
    expect(last.used![0]).toBe(0);
    expect(last.used).toHaveLength(2);
    // The lines for late players vary with the seed.
    const lines = new Set<string>();
    for (let n = 0; n < 6; n++) {
      const idle = close(seedOf(n), startMatch(seedOf(n), idsOf(4), DEFAULT_SETTINGS));
      for (const play of Object.values(idle.r.plays)) lines.add(play.text.replace(/ \S+ /g, " "));
    }
    expect(lines.size).toBeGreaterThan(1);
  });

  it("plays again exactly from its seed and moves", () => {
    for (const size of sizes) expect(play(size, 3)).toEqual(play(size, 3));
    expect(play(6, 3)).not.toEqual(play(6, 4));
  });

  it("groups everyone each round, with one clean player from round 2 who is never clean twice", () => {
    for (const size of sizes) {
      const cleans = new Map<number, number | null>();
      const final = play(size, size, (match) => {
        expect(match.r.groups.flat().sort()).toEqual(idsOf(size).sort());
        expect(new Set(match.r.passages).size).toBe(match.r.groups.length);
        cleans.set(match.round, match.r.clean);
      });
      expect(cleans.get(0)).toBeNull();
      expect(cleans.get(1)).not.toBeNull();
      expect(cleans.get(2)).not.toBe(cleans.get(1));
      expect(final.cleans).toEqual([cleans.get(1), cleans.get(2)]);
    }
  });

  it("offers a plain, an odd and a weird word, and no word twice in a round", () => {
    play(8, 1, (match) => {
      const offers = Object.values(match.r.offers);
      for (const offer of offers) expect(offer.map((o) => o.v)).toEqual([...PLANTED_VALUES]);
      const words = offers.flat().map((o) => o.w);
      expect(new Set(words).size).toBe(words.length);
    });
  });

  it("every sentence holds its code words, also one the server wrote", () => {
    play(7, 2, (match) => {
      for (const [id, p] of Object.entries(match.r.plays)) {
        expect(problem(p.text, p.codes.map((c) => c.w), match.round), p.text).toBeNull();
        expect(p.codes).toHaveLength(p.clean ? 0 : match.round === 2 ? 2 : 1);
        expect(p.clean).toBe(match.r.clean === Number(id));
      }
    });
  });

  it("the final scores are the points of every sentence, the rival bonuses and the kudos", () => {
    for (const size of sizes) {
      let kudos = 0;
      let rounds = 0;
      const made = new Map<number, number>();
      const final = play(size, 40 + size, (match) => {
        if (match.phase === "board" || match.phase === "end") {
          if (rounds === match.round) {
            rounds++;
            kudos += Object.keys(match.r.kudos).length;
            for (const [id, gain] of Object.entries(match.r.gain)) made.set(Number(id), (made.get(Number(id)) ?? 0) + gain);
          }
        }
      });
      expect(rounds).toBe(3);
      expect(final.players.reduce((sum, p) => sum + p.kudos, 0)).toBe(kudos);
      for (const p of final.players) expect(p.score).toBe(made.get(p.id)! + p.kudos * PLANTED_PAY.kudos);
    }
  });

  it("a second move, one out of turn and one for another step change nothing; one no page would send is refused", () => {
    const seed = seedOf(1);
    const ids = idsOf(4);
    let match = startMatch(seed, ids, DEFAULT_SETTINGS);
    const [a] = ids;
    const word = match.r.offers[a][2].w;
    const write: Move = { do: "write", words: [2], text: `The ${word} sat by the door all night.` };
    expect(move(match, WATCHER, write)).toBeNull();
    expect(move(match, a, { do: "guess", marks: {}, lock: true })).toBeNull();
    expect(move(match, a, { do: "kudos", to: ids[1] })).toBeNull();
    expect(() => move(match, a, { ...write, words: [0] })).toThrow();
    expect(() => move(match, a, { ...write, words: [1, 2] })).toThrow();
    expect(() => move(match, a, { ...write, words: [3] })).toThrow();
    match = move(match, a, write)!;
    expect(move(match, a, write)).toBeNull();
    match = close(seed, match);
    expect(match.phase).toBe("guess");
    const [writer] = groupNow(match);
    const [reader] = readersNow(match);
    const other = match.r.groups[1][0];
    expect(move(match, writer, { do: "guess", marks: {}, lock: true })).toBeNull();
    expect(() => move(match, reader, { do: "guess", marks: { [other]: { type: "nonsense" } }, lock: false })).toThrow();
    expect(() => move(match, reader, { do: "guess", marks: { [writer]: { type: "clean" } }, lock: false })).toThrow();
    expect(() => move(match, reader, { do: "guess", marks: { [writer]: { type: "tap", taps: [0, 1] } }, lock: false })).toThrow();
    expect(() => move(match, reader, { do: "guess", marks: { [writer]: { type: "tap", taps: [99] } }, lock: false })).toThrow();
    // Another spelling of a writer's id would be a second mark on one sentence.
    for (const alias of [`0${writer}`, ` ${writer}`, `${writer}.0`]) expect(() => move(match, reader, { do: "guess", marks: { [alias]: { type: "nonsense" } }, lock: false })).toThrow();
    expect(() => move(match, reader, { do: "kudos", to: reader })).toThrow();
    expect(() => move(match, reader, { do: "kudos", to: other })).toThrow();
    match = move(match, reader, { do: "guess", marks: { [writer]: { type: "nonsense" } }, lock: false })!;
    match = move(match, reader, { do: "guess", marks: {}, lock: true })!;
    expect(match.r.marks[reader]).toEqual({});
    expect(move(match, reader, { do: "guess", marks: {}, lock: true })).toBeNull();
    match = move(match, reader, { do: "kudos", to: writer })!;
    match = move(match, reader, { do: "kudos", to: null })!;
    expect(match.r.kudos).toEqual({});
    // Once the review shows what was planted, kudos stay where they are.
    match = move(match, reader, { do: "kudos", to: writer })!;
    for (const id of readersNow(match)) match = move(match, id, { do: "guess", marks: {}, lock: true }) ?? match;
    match = close(seed, match);
    expect(match.phase).toBe("review");
    expect(move(match, reader, { do: "kudos", to: null })).toBeNull();
    expect(match.r.kudos).toEqual({ [reader]: writer });
  });

  it("the hand-picked round: a typed word pays 4, a picked one its own value, and the clean player's is ignored", () => {
    const seed = seedOf(5);
    let match = startMatch(seed, idsOf(5), DEFAULT_SETTINGS);
    while (match.phase !== "give") match = close(seed, match);
    const [typer, picker] = match.players.map((p) => p.id).filter((id) => giverOf(groupOf(match, match.r.clean!), match.r.clean!) !== id);
    expect(() => move(match, typer, { do: "give", word: "two words" })).toThrow();
    expect(() => move(match, typer, { do: "give", which: 3 })).toThrow();
    match = move(match, typer, { do: "give", word: "Spatula" })!;
    match = move(match, picker, { do: "give", which: 1 })!;
    expect(move(match, picker, { do: "give", which: 2 })).toBeNull();
    match = close(seed, close(seed, match));
    const taker = (giver: number) => match.players.map((p) => p.id).find((id) => giverOf(groupOf(match, id), id) === giver)!;
    expect(match.r.plays[taker(typer)].codes).toEqual(taker(typer) === match.r.clean ? [] : [{ w: "spatula", v: PLANTED_CUSTOM_VALUE, typed: true }]);
    expect(match.r.plays[taker(picker)].codes).toEqual(taker(picker) === match.r.clean ? [] : [match.r.offers[taker(picker)][1]]);
    expect(match.r.plays[match.r.clean!]).toMatchObject({ clean: true, codes: [] });
    expect(Object.keys(match.r.gave)).toHaveLength(5);
  });

  it("a guess step asks only the readers, and closes on a clock that grows with the group", () => {
    const seed = seedOf(2);
    let match = startMatch(seed, idsOf(5), DEFAULT_SETTINGS);
    expect(stepMs(match)!.ms).toBe(DEFAULT_SETTINGS.write * 1000);
    match = close(seed, match);
    for (let i = 0; i < match.r.groups.length; i++) {
      expect(match.phase).toBe("guess");
      const group = groupNow(match);
      expect(stepMs(match)!.ms).toBe(DEFAULT_SETTINGS.guess * 1000 * group.length);
      expect(match.players.filter((p) => !isIn(match, p.id)).map((p) => p.id)).toEqual(readersNow(match));
      match = close(seed, match);
      for (let n = 0; n < group.length; n++) {
        expect(match.phase).toBe("review");
        expect(stepMs(match)!.grace).toBe(0);
        match = close(seed, match);
      }
    }
    expect(match.phase).toBe("board");
  });
});

describe("what a page is told", () => {
  // Every word of a view, whatever field it is in.
  const told = (view: unknown) => JSON.stringify(view);

  it("never another player's words, who is clean, or a mark, before the review", () => {
    for (const size of [4, 5, 8]) {
      play(size, 7 + size, (match) => {
        const { r, phase } = match;
        if (phase === "review" || phase === "board" || phase === "end") return;
        for (const viewer of [...match.players.map((p) => p.id), WATCHER]) {
          const view = viewFor(match, viewer);
          const text = told(view);
          expect(text).not.toContain('"codes"');
          expect(view.review).toBeNull();
          expect(view.end).toBeNull();
          // Only their own words, or in the hand-picked round the three of the player they give to.
          const mine = view.mine;
          const allowed = new Set(mine?.give ? r.offers[mine.give.to].map((o) => o.w) : mine?.write ? mine.write.offer.map((o) => o.w) : []);
          const sentences = Object.values(r.plays).map((p) => p.text).join(" ");
          for (const [id, offer] of Object.entries(r.offers)) {
            for (const { w } of offer) {
              if (allowed.has(w) || (phase === "guess" && sentences.includes(w))) continue;
              expect(text, `${phase}: ${w} of ${id} shown to ${viewer}`).not.toContain(`"${w}"`);
            }
          }
          if (phase === "write") {
            expect(mine?.write?.clean ?? false).toBe(r.clean === viewer);
            for (const p of Object.values(r.plays)) if (p.text !== mine?.write?.written) expect(text).not.toContain(p.text);
          }
          if (phase === "guess") {
            // Taps and clean calls are secret; a nonsense call is public.
            expect(text).not.toContain('"clean":');
            for (const [reader, marks] of Object.entries(r.marks)) {
              for (const [writer, mark] of Object.entries(marks)) {
                if (Number(reader) === viewer && groupNow(match).includes(Number(writer))) expect(mine!.marks[writer]).toEqual(mark);
                else if (mark.type !== "nonsense") expect(view.guess!.calling[writer] ?? []).not.toContain(Number(reader));
              }
            }
            expect(Object.keys(mine?.marks ?? {}).every((w) => groupNow(match).includes(Number(w)))).toBe(true);
          }
          // Kudos stay secret until the end.
          if (Object.keys(r.kudos).length) expect(view.mine?.kudos ?? null).toBe(r.kudos[viewer] ?? null);
          if (viewer === WATCHER) expect(view.mine).toBeNull();
        }
      });
    }
  });

  it("the clipping with its sentences pasted in, a pair's without a third gap", () => {
    const seed = seedOf(9);
    let match = startMatch(seed, idsOf(5), DEFAULT_SETTINGS);
    const writing = viewFor(match, match.r.groups[0][0]).mine!.write!;
    expect(writing.clipping.parts.filter((p) => "writer" in p).map((p) => ("writer" in p ? [p.writer, p.text] : null))).toEqual(match.r.groups[0].map((id) => [id, null]));
    match = close(seed, match);
    while (match.phase !== "end") {
      if (match.phase === "guess") {
        const { clipping, readers } = viewFor(match, WATCHER).guess!;
        const gaps = clipping.parts.flatMap((p) => ("writer" in p ? [p] : []));
        expect(gaps.map((g) => g.writer)).toEqual(groupNow(match));
        expect(gaps.map((g) => g.text)).toEqual(groupNow(match).map((id) => match.r.plays[id].text));
        expect(told(clipping)).not.toMatch(/\{[ABC]\}/);
        expect(readers).toEqual(readersNow(match));
      }
      match = close(seed, match);
    }
  });

  it("a review tells everything about its sentence, and the end the kudos and the sentences that fooled the most", () => {
    const final = play(6, 12, (match) => {
      if (match.phase !== "review") return;
      const { review } = viewFor(match, WATCHER);
      const writer = groupNow(match)[match.r.sentence];
      expect(review).toMatchObject({ writer, text: match.r.plays[writer].text, codes: match.r.plays[writer].codes, sentence: match.r.sentence });
      expect(Object.keys(review!.from).map(Number)).toEqual(readersNow(match));
      expect(review!.rival === null).toBe(match.r.sentence < groupNow(match).length - 1);
      expect(review!.beats.at(-1)).toEqual({ k: "tally" });
    });
    const { end, players } = viewFor(final, WATCHER);
    expect(Object.values(end!.kudos).reduce((a, b) => a + b, 0)).toBe(final.players.reduce((sum, p) => sum + p.kudos, 0));
    expect(end!.featured.length).toBeLessThanOrEqual(2);
    const shares = final.featured.map((f) => f.fooled / f.readers).sort((a, b) => b - a);
    expect(end!.featured.map((f) => f.fooled / f.readers)).toEqual(shares.filter((s) => s > 0).slice(0, 2));
    expect(players.map((p) => p.score)).toEqual(final.players.map((p) => p.score));
  });
});
