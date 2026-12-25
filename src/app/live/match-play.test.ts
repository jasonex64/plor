import { describe, expect, it } from "vitest";
import { FAVORITES_STEP_MS, FAVORITES_TRICK_REVEAL_MS } from "@/config/tunables";
import { stackRevealMs, type Rank } from "@/live/favorites/rules";
import type { HandCard, MatchView, Shown } from "@/live/favorites/state";
import {
  answerMove,
  beatAt,
  cleanText,
  clockText,
  clockTotal,
  elapsedOf,
  emptyDraft,
  heldScore,
  lastMove,
  leftAt,
  listNames,
  nextPick,
  shownScores,
  stackBeats,
  stackEnds,
  stackMarks,
  stackStage,
  trickBeats,
  trickMarks,
  trickStage,
  verdict,
  watchedMs,
  writeMove,
} from "./match-play";

// docs/milestones/M33-33c-match.md, 33c-2: the clock, a reveal's beats, the scores held back, and what a clock's end sends.
const card = (id: string, rank: Rank | null = 1): HandCard & { rank: Rank | null } => ({ id, writer: 9, category: "Fruits", text: id, rank });
const play = (player: number, ranks: (Rank | null)[], points: number, double = false): Shown => ({
  player,
  cards: ranks.map((rank, i) => card(`${player}-${i}`, rank)),
  double,
  won: points > 0,
  points,
});
const players = (scores: number[]): MatchView["players"] => scores.map((score, i) => ({ id: i + 1, name: `P${i + 1}`, colour: i, away: false, score, in: false }));

describe("the clock", () => {
  it("counts down from what was left when the reply arrived, and stops at 0", () => {
    expect(leftAt(12_000, 1_000, 1_000)).toBe(12_000);
    expect(leftAt(12_000, 1_000, 5_500)).toBe(7_500);
    expect(leftAt(12_000, 1_000, 90_000)).toBe(0);
  });

  it("writes seconds, and minutes for a long step", () => {
    expect(clockText(11_001, 12_000)).toBe("12");
    expect(clockText(0, 12_000)).toBe("0");
    expect(clockText(125_000, 200_000)).toBe("2:05");
    expect(clockText(59_000, 60_000)).toBe("0:59");
  });

  it("runs as long as the host's timer makes the step", () => {
    expect(clockTotal("trick", "normal")).toBe(FAVORITES_STEP_MS.trick);
    expect(clockTotal("answer", "slow")).toBe(300_000);
    expect(clockTotal("answer", "fast")).toBe(140_000);
  });
});

describe("a trick's reveal", () => {
  it("is as long as the server makes it", () => {
    const { before, card: each, after } = FAVORITES_TRICK_REVEAL_MS;
    for (const n of [3, 8]) expect(trickBeats(n).total).toBe(before + n * each + after);
  });

  it("turns the ranks in the order laid, then calls it, pays, and fines", () => {
    const at = trickBeats(3);
    expect(trickStage(0, 3, true)).toEqual({ ruled: false, turned: 0, called: false, paying: false, paid: false, fining: false, fined: false });
    expect(trickStage(at.ranks[0], 3, true).turned).toBe(1);
    expect(trickStage(at.ranks[2] - 1, 3, true).turned).toBe(2);
    expect(trickStage(at.call - 1, 3, true)).toMatchObject({ turned: 3, called: false });
    expect(trickStage(at.pay, 3, true)).toMatchObject({ called: true, paying: true, paid: false });
    expect(trickStage(at.paid, 3, true)).toMatchObject({ paying: false, paid: true, fining: false });
    expect(trickStage(at.fine, 3, true)).toMatchObject({ fining: true, fined: false });
    expect(trickStage(at.total, 3, true)).toMatchObject({ fining: false, fined: true });
    expect(trickStage(at.total, 3, false)).toMatchObject({ fining: false, fined: false, paid: true });
  });

  it("leaves time to read after the last beat, with a wrong Double too", () => {
    for (const n of [3, 8]) expect(trickBeats(n).total - Math.max(...trickMarks(n, true))).toBeGreaterThanOrEqual(8_000);
  });

  it("puts a page that arrives late at the beat the others are at", () => {
    const total = trickBeats(4).total;
    const elapsed = elapsedOf(total, total - trickBeats(4).ranks[2] - 10);
    expect(trickStage(elapsed, 4, false).turned).toBe(3);
    expect(beatAt(trickMarks(4, false), elapsed)).toEqual({ passed: 4, wait: 590 });
    expect(beatAt(trickMarks(4, false), total)).toEqual({ passed: 8, wait: null });
  });
});

describe("the Stack's reveal", () => {
  // A stack of three that stands, one that falls at its second card, one of two whose last card makes it fall.
  const stacks = [play(1, [1, 2, 6], 7), play(2, [3, 1, null, null], 0), play(3, [4, 2], 0)];

  it("ends each stack where it falls, or at its last card", () => {
    expect(stackEnds(stacks)).toEqual([2, 1, 1]);
  });

  it("is as long as the server makes it", () => {
    const full: Rank[][] = [[1, 2, 6], [3, 1, 5, 6], [4, 2], [1, 1, 2, 3, 4, 6]];
    const shown = full.map((ranks, i) => play(i + 1, ranks, 0));
    expect(stackBeats(stackEnds(shown)).total).toBe(stackRevealMs(full));
    expect(watchedMs({ phase: "stackReveal", players: players([0, 0, 0, 0]), shown })).toBe(stackRevealMs(full));
  });

  it("turns one card of every standing stack at a time, and shows a result after its turn", () => {
    const ends = stackEnds(stacks);
    const at = stackBeats(ends);
    expect(at.flips).toHaveLength(3);
    expect(stackStage(at.flips[0] - 1, ends)).toEqual({ flipped: 0, settled: 0, won: false });
    expect(stackStage(at.flips[1], ends)).toEqual({ flipped: 2, settled: 1, won: false });
    expect(stackStage(at.results[1], ends)).toEqual({ flipped: 2, settled: 2, won: false });
    expect(stackStage(at.won, ends)).toEqual({ flipped: 3, settled: 3, won: true });
    expect(stackMarks(ends)).toEqual([...at.flips, ...at.results, at.won]);
  });
});

describe("a watched step's length", () => {
  it("is the server's", () => {
    expect(watchedMs({ phase: "deal", players: players([0, 0, 0]), shown: null })).toBe(FAVORITES_STEP_MS.deal);
    expect(watchedMs({ phase: "landing", players: players([0, 0, 0]), shown: null })).toBe(FAVORITES_STEP_MS.landing);
    expect(watchedMs({ phase: "reveal", players: players([0, 0, 0]), shown: [] })).toBe(trickBeats(3).total);
    expect(watchedMs({ phase: "trick", players: players([0, 0, 0]), shown: null })).toBeNull();
  });
});

describe("scores", () => {
  it("are shown without a reveal's points until they land", () => {
    expect(heldScore(5, 2, false)).toBe(3);
    expect(heldScore(5, 2, true)).toBe(5);
    expect(heldScore(-1, -1, false)).toBe(0);
  });

  it("in a trick: the winner's after the points travel, a wrong Double's after that", () => {
    // The server's scores already hold this trick: player 1 won 2 with a Double, player 2 lost 1 with one.
    const match = { phase: "reveal" as const, players: players([3, -1, 0]), shown: [play(1, [1], 2, true), play(2, [4], -1, true), play(3, [2], 0)] };
    const at = trickBeats(3);
    expect([...shownScores(match, 0)]).toEqual([[1, 1], [2, 0], [3, 0]]);
    expect([...shownScores(match, at.paid - 1)]).toEqual([[1, 1], [2, 0], [3, 0]]);
    expect([...shownScores(match, at.paid)]).toEqual([[1, 3], [2, 0], [3, 0]]);
    expect([...shownScores(match, at.fined)]).toEqual([[1, 3], [2, -1], [3, 0]]);
  });

  it("in the Stack: each stack's when its last card's result shows", () => {
    const shown = [play(1, [1, 2], 2), play(2, [1, 2, 3, 6], 7), play(3, [5, 1, null], 0)];
    const match = { phase: "stackReveal" as const, players: players([4, 9, 1]), shown };
    const at = stackBeats(stackEnds(shown));
    expect([...shownScores(match, 0)]).toEqual([[1, 2], [2, 2], [3, 1]]);
    expect([...shownScores(match, at.results[1])]).toEqual([[1, 4], [2, 2], [3, 1]]);
    expect([...shownScores(match, at.results[3])]).toEqual([[1, 4], [2, 9], [3, 1]]);
  });

  it("are the server's in every other step", () => {
    expect([...shownScores({ phase: "trick", players: players([4, 9]), shown: null }, 0)]).toEqual([[1, 4], [2, 9]]);
  });
});

describe("what a clock's end sends", () => {
  const hand = ["a", "b", "c", "d", "e", "f"].map((id) => card(id));
  const mine = (moves: NonNullable<MatchView["mine"]>["moves"] = []): MatchView["mine"] => ({ hand, canDouble: true, offers: null, categories: null, moves });
  const at = (phase: MatchView["phase"], more: Partial<Pick<MatchView, "round" | "kind" | "laying" | "mine">> = {}) => ({
    phase,
    round: 0 as const,
    kind: "best" as const,
    laying: null,
    mine: mine(),
    ...more,
  });

  it("keeps a typed line as the server will: one line, 24 characters", () => {
    expect(cleanText("  ice   cream\nflavors ")).toBe("ice cream flavors");
    expect(cleanText("x".repeat(30))).toHaveLength(24);
    expect(cleanText("Things that are too long")).toBe("Things that are too long");
  });

  it("sends categories and answers half typed, blanks and all", () => {
    const draft = { ...emptyDraft(), write: ["Soups ", "", "Pizza  toppings"] };
    expect(lastMove(at("write"), 1, draft)).toEqual({ do: "write", categories: ["Soups", "", "Pizza toppings"] });
    expect(writeMove(draft.write)).toEqual(lastMove(at("write"), 1, draft));
    const lists = emptyDraft().answer;
    lists[1][5] = " Beets";
    expect(lastMove(at("answer"), 1, { ...emptyDraft(), answer: lists })).toEqual(answerMove(lists));
    expect((answerMove(lists) as { lists: string[][] }).lists[1]).toEqual(["", "", "", "", "", "Beets"]);
  });

  it("sends nothing for someone watching, or for a step already answered", () => {
    expect(lastMove(at("write", { mine: null }), 1, emptyDraft())).toBeNull();
    expect(lastMove(at("write", { mine: mine([{ do: "write", categories: ["a", "b", "c"] }]) }), 1, emptyDraft())).toBeNull();
    expect(lastMove(at("pick"), 1, emptyDraft())).toBeNull();
    expect(lastMove(at("reveal"), 1, emptyDraft())).toBeNull();
  });

  it("lays a card only when one is raised and it is this player's turn", () => {
    const laying = { order: [1, 2, 3], turn: 1, laid: [] };
    expect(lastMove(at("trick", { laying }), 1, emptyDraft())).toBeNull();
    expect(lastMove(at("trick", { laying }), 2, { ...emptyDraft(), raised: ["b"] })).toBeNull();
    expect(lastMove(at("trick", { laying }), 1, { ...emptyDraft(), raised: ["b"], double: true })).toEqual({ do: "play", cards: ["b"], double: true });
    // A card that has left the hand since it was raised isn't sent.
    expect(lastMove(at("trick", { laying }), 1, { ...emptyDraft(), raised: ["z"] })).toBeNull();
  });

  it("lays two in Pairs, never one", () => {
    const pairs = { round: 1 as const, kind: "pairs" as const, laying: { order: [1, 2, 3], turn: 1, laid: [] } };
    expect(lastMove(at("trick", pairs), 1, { ...emptyDraft(), raised: ["b"] })).toBeNull();
    expect(lastMove(at("trick", pairs), 1, { ...emptyDraft(), raised: ["b", "e"] })).toEqual({ do: "play", cards: ["b", "e"], double: false });
  });

  it("calls no Double that is used up", () => {
    const laying = { order: [1, 2, 3], turn: 1, laid: [] };
    const used = { ...mine()!, canDouble: false };
    expect(lastMove(at("trick", { laying, mine: used }), 1, { ...emptyDraft(), raised: ["b"], double: true })).toMatchObject({ double: false });
  });

  it("swaps what is raised, or keeps all", () => {
    expect(lastMove(at("swap"), 1, emptyDraft())).toEqual({ do: "swap", cards: [] });
    expect(lastMove(at("swap"), 1, { ...emptyDraft(), raised: ["a", "f"] })).toEqual({ do: "swap", cards: ["a", "f"] });
  });

  it("locks in the Stack as laid; one card gets a second; none is left to the server", () => {
    expect(lastMove(at("stack"), 1, { ...emptyDraft(), row: ["d", "a", "f"] })).toEqual({ do: "stack", cards: ["d", "a", "f"] });
    expect(lastMove(at("stack"), 1, { ...emptyDraft(), row: ["a"] })).toEqual({ do: "stack", cards: ["a", "b"] });
    expect(lastMove(at("stack"), 1, emptyDraft())).toBeNull();
  });

  it("knows which pick is next from the moves made", () => {
    expect(nextPick(mine())).toBe(0);
    expect(nextPick(mine([{ do: "pick", n: 0, which: 1 }, { do: "pick", n: 2, which: 0 }]))).toBe(1);
    expect(nextPick(mine([0, 1, 2].map((n) => ({ do: "pick" as const, n, which: 0 as const }))))).toBe(3);
  });
});

describe("the call", () => {
  const name = (id: number) => `P${id}`;

  it("names one winner, the points and the reason", () => {
    const v = verdict([play(1, [2], 1), play(2, [3], 0), play(3, [5], 0)], "best", 3, name);
    expect(v).toMatchObject({ ids: [1], call: "P1 takes it!", pts: "+1", why: "best rank on the table", more: "" });
  });

  it("says so when the hated card beats a #1, and when a Double was right", () => {
    expect(verdict([play(1, [1], 0), play(2, [6], 1)], "best", 9, name).why).toBe("hated beats a #1");
    expect(verdict([play(1, [1], 2, true), play(2, [3], 0)], "best", 1, name)).toMatchObject({ call: "You take it!", pts: "+2", why: "best rank on the table, and a right Double pays twice" });
  });

  it("gives everyone tied the full points", () => {
    const v = verdict([play(1, [2], 2), play(2, [2], 4, true), play(3, [4], 0)], "middle", 2, name);
    expect(v).toMatchObject({ ids: [1, 2], call: "P1 and you tie,", pts: "+2, Double +4", more: "everyone tied gets the full points", why: "closest to 3" });
    expect(verdict([1, 2, 3, 4].map((id) => play(id, [3, 3], 4)), "pairs", 9, name)).toMatchObject({ call: "4 players match,", pts: "+4 each" });
  });

  it("says when nobody takes it", () => {
    expect(verdict([play(1, [2], 0), play(2, [2], 0)], "odd", 1, name)).toMatchObject({ ids: [], call: "Nobody takes it", why: "every rank was matched" });
    expect(verdict([play(1, [2, 3], 0), play(2, [1, 2], 0)], "pairs", 1, name).why).toBe("no two cards matched");
  });

  it("lists names in a line", () => {
    expect(listNames(["Mina"])).toBe("Mina");
    expect(listNames(["Mina", "Theo", "you"])).toBe("Mina, Theo and you");
  });
});
