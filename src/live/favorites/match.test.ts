// Whole matches of the Favorites engine (docs/milestones/M33-33c-match.md, Acceptance criteria): the deal, who is shown
// what, replay, and that no seat's view holds what it may not. The card rules alone are in rules.test.ts.
import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { FAVORITES_LISTS, FAVORITES_OPENING, FAVORITES_REST, FAVORITES_ROUND_2_DRAW, FAVORITES_STACK_PAY, LIVE_MIN_PLAYERS, LIVE_SEATS } from "@/config/tunables";
import { close, isIn, move, movesOf, RAN_OUT, startMatch, stepMs, turnOf, type Match } from "./match";
import { roundPlan, stackFall } from "./rules";
import { DEFAULT_SETTINGS, SETTINGS, type Move, type Phase, type Settings, type ShownCard } from "./state";
import { viewFor, type StateView } from "./view";

// These tests play hundreds of matches: up to 2.4 s each on a quick machine, over Vitest's 5 s limit on a slow CI runner.
vi.setConfig({ testTimeout: 30_000 });

// The 1,000 of the ticket were run once (docs/milestones/M33-33c-match.md, Evidence); every run plays a hundred, for speed.
const SEEDS = 100;
const WATCHER = 999;
const seedOf = (n: number) => createHash("sha256").update(`match ${n}`).digest("hex");
const CATEGORIES = Array.from({ length: 120 }, (_, i) => `Database ${i}`);
const idsOf = (size: number) => Array.from({ length: size }, (_, i) => 11 + i * 7);
const sizes = Array.from({ length: LIVE_SEATS - LIVE_MIN_PLAYERS + 1 }, (_, i) => LIVE_MIN_PLAYERS + i);

// A small generator of its own, so the players' choices don't lean on the engine's chance.
function dice(seed: number) {
  let a = seed * 2654435761;
  return (n: number) => {
    a = (Math.imul(a ^ (a >>> 15), 2246822519) + 0x6d2b79f5) >>> 0;
    return (a >>> 8) % n;
  };
}

const ranksOf = (cards: ShownCard[]) => cards.map((c) => c.rank);
const sorted = (ranks: readonly number[]) => [...ranks].sort();

// A legal move of a player who picks at random, or null when the step asks nothing of them.
function anyMove(match: Match, id: number, roll: (n: number) => number): Move | null {
  const { hand, doubled } = match.players.find((p) => p.id === id)!;
  const cards = (n: number) => {
    const from = hand.map((c) => c.id);
    return Array.from({ length: n }, () => from.splice(roll(from.length), 1)[0]);
  };
  switch (match.phase) {
    case "write":
      return { do: "write", categories: Array.from({ length: FAVORITES_LISTS }, (_, n) => (roll(6) ? `By ${id} ${n}` : "")) };
    case "pick":
      return { do: "pick", n: movesOf(match, id).length, which: roll(2) as 0 | 1 };
    case "answer":
      return { do: "answer", lists: Array.from({ length: FAVORITES_LISTS }, (_, n) => Array.from({ length: 6 }, (_, i) => (roll(9) ? `${id}/${n}/${i + 1}` : ""))) };
    case "trick":
      return { do: "play", cards: cards(roundPlan(match.round, match.round ? match.objective! : "best").need), double: match.settings.double === "on" && !doubled[match.round] && roll(3) === 0 };
    case "objective":
      return match.picker === id ? { do: "objective", which: roll(2) as 0 | 1 } : null;
    case "swap":
      return { do: "swap", cards: cards(roll(3)) };
    case "stack":
      return { do: "stack", cards: cards(2 + roll(5)) };
    case "end":
      return null;
    default:
      return { do: "next" };
  }
}

type Log = ({ player: number; move: Move } | "close")[];

// Plays a match to its end, everyone moving at random and one in seven missing a step. seen: called with every state.
function playOut(n: number, size: number, seen: (match: Match) => void = () => {}, settings = DEFAULT_SETTINGS) {
  const roll = dice(n * 10 + size);
  const ids = idsOf(size);
  const log: Log = [];
  const phases: Phase[] = [];
  let match = startMatch(seedOf(n), ids, CATEGORIES, [], settings);
  seen(match);
  while (match.phase !== "end") {
    phases.push(match.phase);
    for (const id of ids) {
      while (!isIn(match, id) && roll(7)) {
        const made = anyMove(match, id, roll)!;
        match = move(match, id, made)!;
        log.push({ player: id, move: made });
        seen(match);
      }
    }
    match = close(seedOf(n), match);
    log.push("close");
    seen(match);
  }
  return { match, log, phases, ids };
}

// A trick is a step for each player's turn, then its reveal.
const ROUND = (tricks: number, size: number) => Array.from({ length: tricks }, (): Phase[] => [...Array<Phase>(size).fill("trick"), "reveal"]).flat();
const steps = (round2: number, size: number): Phase[] => ["write", "pick", "answer", "deal", ...ROUND(4, size), "objective", "landing", "swap", ...ROUND(round2, size), "swap", "landing", "stack", "stackReveal"];

describe.each(sizes)("a match of %i", (size) => {
  it(`deals evenly, shows nobody their own, and ends, for ${SEEDS} seeds`, () => {
    for (let n = 0; n < SEEDS; n++) {
      const problems: string[] = [];
      const check = (ok: boolean, what: string) => ok || problems.push(`${what}, seed ${n}`);
      let round2 = 4;
      const rests = new Set<string>();
      const { match, phases } = playOut(n, size, (m) => {
        if (m.phase === "pick" && !Object.keys(m.moves).length) {
          const offers = m.players.flatMap((p) => p.offers.flat().map((o) => ({ ...o, to: p.id })));
          const theirs = offers.filter((o) => o.text.startsWith("By "));
          check(theirs.every((o) => !o.text.startsWith(`By ${o.to} `)), "nobody is offered their own category");
          check(sorted(theirs.map((o) => o.text as never)).join() === sorted(m.players.flatMap((p) => p.written.filter(Boolean)) as never[]).join(), "each written category is offered once");
          const plors = offers.filter((o) => o.text.startsWith("Database")).map((o) => o.text);
          check(new Set(plors).size === plors.length && plors.length + theirs.length === size * FAVORITES_LISTS * 2, "database offers don't repeat");
        }
        if (m.phase === "deal" && !Object.keys(m.moves).length) {
          for (const p of m.players) {
            check(sorted(ranksOf(p.hand)).join() === sorted(FAVORITES_OPENING).join(), "the opening hand's ranks");
            check(ranksOf(p.draw).join() === FAVORITES_ROUND_2_DRAW.join(), "the draw before round 2");
            check(sorted(ranksOf(p.rest)).join() === sorted(FAVORITES_REST).join(), "the rest's ranks");
            rests.add(ranksOf(p.rest).join());
            check([...p.hand, ...p.draw, ...p.rest].every((c) => c.writer !== p.id), "nobody is dealt their own card");
          }
          const all = m.players.flatMap((p) => [...p.hand, ...p.draw, ...p.rest]);
          check(new Set(all.map((c) => c.id)).size === size * 18, "every card is dealt once");
          check(all.every((c) => c.text === RAN_OUT || c.text.endsWith(`/${c.rank}`)), "a card's rank is its place in the list");
        }
        if (m.phase === "landing" && m.objective) round2 = m.objective === "pairs" ? 2 : 4;
      });
      check(rests.size === 1, "everyone shares the order of the rest");
      check(phases.join() === steps(round2, size).join(), "the steps");
      check(match.players.every((p) => p.rest.length <= 4 && p.draw.length === 0), "the piles");
      expect(problems).toEqual([]);
    }
  });
});

describe("a match", () => {
  it("replays from its seed and moves to the very same state", () => {
    for (let n = 0; n < 50; n++) {
      const { match, log, ids } = playOut(n, sizes[n % sizes.length]);
      // As the database keeps them: through JSON.
      const again = (JSON.parse(JSON.stringify(log)) as Log).reduce<Match>(
        (m, entry) => (entry === "close" ? close(seedOf(n), m) : move(m, entry.player, entry.move)!),
        startMatch(seedOf(n), ids, CATEGORIES, [], DEFAULT_SETTINGS),
      );
      expect(JSON.stringify(again)).toBe(JSON.stringify(match));
    }
  });

  it("goes on from JSON as from memory", () => {
    const { match } = playOut(1, 4);
    expect(JSON.parse(JSON.stringify(match))).toEqual(match);
  });

  it("ends when nobody does anything, on cards that say so", () => {
    let match = startMatch(seedOf(1), idsOf(5), CATEGORIES, [], DEFAULT_SETTINGS);
    while (match.phase !== "end") {
      expect(stepMs(match)!.ms).toBeGreaterThan(0);
      match = close(seedOf(1), match);
    }
    expect(stepMs(match)).toBeNull();
    expect(match.players.every((p) => p.lists.length === FAVORITES_LISTS && p.lists.every((l) => l.items.every((t) => t === RAN_OUT)))).toBe(true);
  });

  it("offers a room's seen categories only once the fresh ones run out, and never one a player wrote", () => {
    const start = startMatch(seedOf(2), idsOf(3), CATEGORIES.slice(0, 9), CATEGORIES.slice(9), DEFAULT_SETTINGS);
    const written = move(start, idsOf(3)[0], { do: "write", categories: ["database 0", "x", "y"] })!;
    const others = idsOf(3).slice(1).reduce((m, id) => move(m, id, { do: "write", categories: ["a", "b", "c"] })!, written);
    const { offered } = close(seedOf(2), others);
    expect(offered).toHaveLength(9);
    expect(offered).not.toContain("Database 0");
    expect(offered.filter((c) => CATEGORIES.indexOf(c) >= 9)).toHaveLength(1);
  });

  it("refuses a move twice, out of its step, by a watcher, or with cards that aren't theirs", () => {
    const [a, b] = idsOf(3);
    let match = startMatch(seedOf(3), idsOf(3), CATEGORIES, [], DEFAULT_SETTINGS);
    const write: Move = { do: "write", categories: ["x", "y", "z"] };
    expect(move(match, WATCHER, write)).toBeNull();
    expect(move(match, a, { do: "next" })).toBeNull();
    match = move(match, a, write)!;
    expect(move(match, a, write)).toBeNull();
    match = close(seedOf(3), match);
    match = move(match, a, { do: "pick", n: 1, which: 1 })!;
    expect(move(match, a, { do: "pick", n: 1, which: 0 })).toBeNull();
    expect(move(match, a, { do: "pick", n: 0, which: 0 })).not.toBeNull();
    while (match.phase !== "trick" || turnOf(match) !== a) match = close(seedOf(3), match);
    const [mine, second] = match.players[0].hand.map((c) => c.id);
    const theirs = match.players[1].hand[0].id;
    expect(isIn(match, b)).toBe(true);
    expect(move(match, b, { do: "play", cards: [theirs], double: false })).toBeNull();
    const bad = expect.objectContaining({ code: "bad_request" });
    expect(() => move(match, a, { do: "play", cards: [theirs], double: false })).toThrow(bad);
    expect(() => move(match, a, { do: "play", cards: [mine, second], double: false })).toThrow(bad);
    expect(() => move(match, a, { do: "play", cards: [], double: false })).toThrow(bad);
    match = close(seedOf(3), move(match, a, { do: "play", cards: [mine], double: true })!);
    while (match.phase !== "trick" || turnOf(match) !== a) match = close(seedOf(3), match);
    expect(() => move(match, a, { do: "play", cards: [second], double: true })).toThrow(bad);
    while (match.phase !== "swap") match = close(seedOf(3), match);
    const hand = match.players[0].hand.map((c) => c.id);
    expect(() => move(match, a, { do: "swap", cards: hand.slice(0, 3) })).toThrow(bad);
    expect(() => move(match, a, { do: "swap", cards: [hand[0], hand[0]] })).toThrow(bad);
    while (match.phase !== "stack") match = close(seedOf(3), match);
    expect(() => move(match, a, { do: "stack", cards: [match.players[0].hand[0].id] })).toThrow(bad);
  });
});

describe("a trick", () => {
  it("goes round the ring from a seat that moves on one each trick, each card read by all as it is laid, no rank until the last", () => {
    for (const size of sizes) {
      const firsts: number[] = [];
      const ids = idsOf(size);
      let match = startMatch(seedOf(size), ids, CATEGORIES, [], { ...DEFAULT_SETTINGS, round2: "middle" });
      while (match.phase !== "end") {
        if (match.phase !== "trick") {
          match = close(seedOf(size), match);
          continue;
        }
        const order: number[] = [];
        while (match.phase === "trick") {
          const { laying, shown } = viewFor(match, WATCHER);
          expect(shown).toBeNull();
          expect(laying!.laid.map((l) => l.player)).toEqual(order);
          expect(laying!.laid.every((l) => l.cards.every((c) => c.text && c.category && !("rank" in c)))).toBe(true);
          order.push(laying!.turn);
          const { hand } = match.players.find((p) => p.id === laying!.turn)!;
          match = close(seedOf(size), move(match, laying!.turn, { do: "play", cards: [hand[0].id], double: false })!);
        }
        expect(order).toEqual(ids.map((_, i) => ids[(ids.indexOf(order[0]) + i) % size]));
        expect(match.shown!.map((s) => s.player)).toEqual(order);
        expect(viewFor(match, WATCHER).laying).toBeNull();
        firsts.push(ids.indexOf(order[0]));
      }
      expect(firsts).toEqual(Array.from({ length: 8 }, (_, i) => (firsts[0] + i) % size));
    }
  });

  it("starts at any seat, and is revealed for longer the more there are to turn up", () => {
    const starts = new Set<number>();
    for (let n = 0; n < 60; n++) {
      let match = startMatch(seedOf(n), idsOf(4), CATEGORIES, [], DEFAULT_SETTINGS);
      while (match.phase !== "trick") match = close(seedOf(n), match);
      starts.add(match.starts);
    }
    expect(starts.size).toBe(4);
    const reveal = (size: number) => {
      let match = startMatch(seedOf(1), idsOf(size), CATEGORIES, [], DEFAULT_SETTINGS);
      while (match.phase !== "reveal") match = close(seedOf(1), match);
      return stepMs(match)!.ms;
    };
    expect([reveal(3), reveal(8)]).toEqual([16_700, 19_700]);
  });
});

describe("the host's settings", () => {
  const all = Object.entries(SETTINGS).reduce<Settings[]>(
    (made, [name, choices]) => made.flatMap((settings) => choices.map((choice) => ({ ...settings, [name]: choice }))),
    [DEFAULT_SETTINGS],
  );

  it("each play a whole match with the steps and points they say, in every mix of them", () => {
    expect(all).toHaveLength(3 * 2 * 6 * 3 * 2);
    const drawn = new Set<string>();
    let stood = 0;
    all.forEach((settings, n) => {
      const kinds = new Set<string>();
      const { match, phases } = playOut(n, sizes[n % sizes.length], (m) => {
        if (m.objective) kinds.add(m.objective);
        for (const s of m.shown ?? []) if (settings.double === "off") expect(s.double).toBe(false);
        for (const s of m.phase === "stackReveal" && settings.final !== "off" ? m.shown! : []) {
          expect(s.points).toBe(s.won ? FAVORITES_STACK_PAY[settings.final as "big" | "small"][s.cards.length - 2] : 0);
          if (s.won && settings.final === "small") stood++;
        }
      }, settings);
      const expected = steps(match.objective === "pairs" ? 2 : 4, match.players.length)
        .filter((phase) => (phase !== "write" || settings.categories === "mix") && (phase !== "objective" || settings.round2 === "last"));
      expect(phases).toEqual(settings.final === "off" ? expected.slice(0, -4) : expected);
      expect(kinds.size).toBe(1);
      if (settings.round2 === "random") drawn.add(match.objective!);
      if (settings.round2 !== "last" && settings.round2 !== "random") expect(match.objective).toBe(settings.round2);
      if (settings.categories === "plor") expect(new Set(match.offered).size).toBe(match.players.length * FAVORITES_LISTS * 2);
    });
    expect(stood).toBeGreaterThan(0);
    expect(drawn.size).toBe(4);
  });

  it("stretch the clock of what players do, not of what they watch", () => {
    const lengths = (timer: Settings["timer"]) => {
      let match = startMatch(seedOf(1), idsOf(3), CATEGORIES, [], { ...DEFAULT_SETTINGS, timer });
      const ms: Partial<Record<Phase, number>> = {};
      while (match.phase !== "reveal") {
        ms[match.phase] = stepMs(match)!.ms;
        match = close(seedOf(1), match);
      }
      return ms;
    };
    expect(lengths("normal")).toEqual({ write: 60_000, pick: 45_000, answer: 200_000, deal: 4_000, trick: 12_000 });
    expect(lengths("slow")).toEqual({ write: 90_000, pick: 67_500, answer: 300_000, deal: 4_000, trick: 18_000 });
    expect(lengths("fast")).toEqual({ write: 42_000, pick: 31_500, answer: 140_000, deal: 4_000, trick: 8_400 });
  });

  it("refuse a Double once it is off, and say there is none to call", () => {
    let match = startMatch(seedOf(1), idsOf(3), CATEGORIES, [], { ...DEFAULT_SETTINGS, double: "off" });
    while (match.phase !== "trick") match = close(seedOf(1), match);
    const id = turnOf(match);
    expect(viewFor(match, id).mine!.canDouble).toBe(false);
    expect(() => move(match, id, { do: "play", cards: [match.players.find((p) => p.id === id)!.hand[0].id], double: true })).toThrow(expect.objectContaining({ code: "bad_request" }));
  });
});

// Every string anywhere in a view, and every object that carries a rank.
function walk(value: unknown, visit: (v: unknown) => void): void {
  visit(value);
  if (value && typeof value === "object") Object.values(value).forEach((v) => walk(v, visit));
}

describe("what a seat is told", () => {
  it("in the Stack's reveal, is no rank after the card that makes a stack fall", () => {
    let fallen = 0;
    for (let n = 0; n < 20; n++) {
      playOut(n, 4, (match) => {
        if (match.phase !== "stackReveal") return;
        viewFor(match, WATCHER).shown!.forEach((s, i) => {
          const ranks = match.shown![i].cards.map((c) => c.rank);
          const fall = stackFall(ranks) ?? ranks.length;
          expect(s.cards.map((c) => c.rank)).toEqual(ranks.map((rank, k) => (k > fall ? null : rank)));
          if (fall < ranks.length - 1) fallen++;
        });
      });
    }
    expect(fallen).toBeGreaterThan(0);
  });

  it.each(sizes)("holds no rank before its flip, no other hand, laid card or answer, and no pile, for a player or a watcher, in matches of %i", (size) => {
    let views = 0;
    for (let n = 0; n < 10; n++) {
      playOut(n, size, (match) => {
        for (const viewer of [...match.players.map((p) => p.id), WATCHER]) {
          const view: StateView = viewFor(match, viewer);
          views++;
          const shown = new Set((match.shown ?? []).flatMap((s) => s.cards.map((c) => c.id)));
          const own = new Set(match.players.find((p) => p.id === viewer)?.hand.map((c) => c.id));
          const elsewhere = new Set(match.players.flatMap((p) => [...p.hand, ...p.draw, ...p.rest]).map((c) => c.id).filter((id) => !own.has(id)));
          walk(view, (v) => {
            if (typeof v === "string" && elsewhere.has(v)) throw new Error(`a card that isn't theirs to see, in ${match.phase}`);
            if (v && typeof v === "object" && "rank" in v && !shown.has((v as ShownCard).id)) throw new Error(`a rank before its flip, in ${match.phase}`);
          });
          // Plain checks: an expect for each of these thousands of views is most of the test's time.
          const must = (ok: boolean, what: string) => {
            if (!ok) throw new Error(`${what}, in ${match.phase}`);
          };
          must(match.phase === "end" || view.end === null, "the end's lists too soon");
          // Another player's move shows only in that they are in; their categories and lists not at all.
          const text = JSON.stringify(view);
          for (const p of match.players) {
            if (p.id === viewer) continue;
            for (const m of movesOf(match, p.id)) if (m.do === "write" || m.do === "answer") must(!text.includes(m.do === "write" ? `By ${p.id} ` : `"${p.id}/`), "what another player wrote");
          }
          must(Object.keys(view).sort().join() === "end,kind,laying,mine,objective,phase,players,round,settings,shown,step,trick", "a field not listed here");
          must(view.players.every((p) => Object.keys(p).sort().join() === "id,in,score"), "a player's field not listed here");
          must(viewer !== WATCHER || view.mine === null, "a hand for someone watching");
        }
      });
    }
    expect(views).toBeGreaterThan(10 * 100);
  });

  it("puts new cards anywhere in the hand, so their place doesn't tell them from the old", () => {
    const places = new Set<number>();
    for (let n = 0; n < 200; n++) {
      let match = startMatch(seedOf(n), idsOf(3), CATEGORIES, [], DEFAULT_SETTINGS);
      while (match.phase !== "swap") match = close(seedOf(n), match);
      const one = match.players[0].draw[0].id;
      match = close(seedOf(n), match);
      places.add(match.players[0].hand.findIndex((c) => c.id === one));
    }
    expect([...places].sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});
