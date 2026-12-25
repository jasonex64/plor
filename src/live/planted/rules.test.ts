// Planted's rules alone (docs/milestones/M36-planted-live-game.md, The match and Scoring), ported with the mock's tests
// (docs/research/mocks/36a/rules.test.mjs). Whole matches are in match.test.ts.
import { describe, expect, it } from "vitest";
import { PLANTED_REVIEW_MS } from "@/config/tunables";
import { beatsOf, bestWriters, customProblem, fallback, giverOf, groupsOf, matches, pieces, problem, reviewMs, rivalBonus, scoreSentence, takerOf, wordsOf, type Mark, type Play } from "./rules";

const one = (w: string, v: number, text = `The ${w} sat by the door all night.`): Play => ({ text, clean: false, codes: [{ w, v }] });
// A tap on the word of a sentence, by the word.
const tap = (play: Play, ...words: string[]): Mark => ({ type: "tap", taps: words.map((w) => wordsOf(play.text).indexOf(w)) });

describe("groups", () => {
  it("pairs everyone, with one group of three when the count is odd", () => {
    for (let n = 4; n <= 8; n++) {
      const groups = groupsOf(Array.from({ length: n }, (_, i) => i));
      expect(groups.flat()).toHaveLength(n);
      expect(groups.map((g) => g.length).sort()).toEqual(n % 2 ? [...Array((n - 3) / 2).fill(2), 3] : Array(n / 2).fill(2));
    }
    expect(() => groupsOf([1, 2, 3])).toThrow();
  });

  it("hands each player a word from the one before them, so everyone gives one and gets one", () => {
    expect(giverOf([4, 9], 4)).toBe(9);
    expect([5, 6, 7].map((p) => giverOf([5, 6, 7], p))).toEqual([7, 5, 6]);
    for (const p of [5, 6, 7]) expect(giverOf([5, 6, 7], takerOf([5, 6, 7], p))).toBe(p);
  });
});

describe("a sentence", () => {
  it("splits into words to tap and what lies between", () => {
    expect(pieces("Don't stop, Colin!").filter((p) => p.word).map((p) => p.t)).toEqual(["Don't", "stop", "Colin"]);
    expect(pieces("Don't stop, Colin!").map((p) => p.t).join("")).toBe("Don't stop, Colin!");
  });

  it("lets a code word take one ending, with the usual spelling changes, and nothing else", () => {
    const yes = [["light", "lights"], ["light", "lighting"], ["bright", "brightly"], ["eat", "eating"], ["bake", "baking"], ["bake", "baked"], ["run", "running"],
      ["carry", "carried"], ["happy", "happily"], ["yodel", "yodelled"], ["box", "boxes"], ["grumpy", "grumpier"], ["Walrus", "WALRUSES"], ["wobble", "wobbled"]];
    const no = [["eat", "ate"], ["light", "delight"], ["light", "lightsaber"], ["car", "carpet"], ["plant", "plan"], ["lights", "light"], ["run", "runnings"]];
    for (const [code, word] of yes) expect(matches(code, word), `${code} ${word}`).toBe(true);
    for (const [code, word] of no) expect(matches(code, word), `${code} ${word}`).toBe(false);
  });

  it("must be long enough, short enough, and hold its words", () => {
    expect(problem("The walruses slept on the pier.", ["walrus"], 0)).toBeNull();
    expect(problem("The seal slept on the pier.", ["walrus"], 0)).toMatch(/needs the word walrus/);
    expect(problem("Walrus walrus walrus.", ["walrus"], 0)).toMatch(/4 words/);
    expect(problem("The walrus " + "really ".repeat(20) + "slept.", ["walrus"], 0)).toMatch(/120 characters/);
    expect(problem("The walrus " + "really ".repeat(19) + "slept.", ["walrus"], 2)).toBeNull();
    expect(problem("The walrus played a tune all night.", ["walrus", "kazoo"], 2)).toMatch(/kazoo/);
    expect(problem("Nothing odd happened here at all.", [], 1)).toBeNull();
  });

  it("is written by the server, with its words, for a player out of time", () => {
    expect(problem(fallback(["walrus"]), ["walrus"], 0)).toBeNull();
    expect(problem(fallback(["walrus", "kazoo"]), ["walrus", "kazoo"], 2)).toBeNull();
    expect(problem(fallback([]), [], 1)).toBeNull();
  });

  it("a typed word is one word of letters, 3 to 14 long", () => {
    expect(customProblem("spatula")).toBeNull();
    for (const bad of ["ab", "two words", "x".repeat(15), "caf\u00e9", "semi-colon", ""]) expect(customProblem(bad), bad).not.toBeNull();
  });
});

describe("scoring", () => {
  it("pays a reader for the word and the writer for every reader fooled", () => {
    const play = one("pigeon", 2);
    const s = scoreSentence(play, [1, 2, 3], { 1: tap(play, "pigeon"), 2: tap(play, "door"), 3: undefined });
    expect(s.from[1]).toEqual({ result: "caught", writer: 0, reader: 1 });
    expect(s.from[2]).toEqual({ result: "fooled", writer: 2, reader: 0 });
    expect(s.from[3].result).toBe("fooled");
    expect([s.got, s.fooled, s.thrown]).toEqual([4, 2, false]);
  });

  it("counts a tap on the word with an ending as a catch", () => {
    const play = one("wobble", 2, "The table wobbled all through the long dinner.");
    expect(scoreSentence(play, [1], { 1: tap(play, "wobbled") }).from[1].result).toBe("caught");
  });

  it("throws a sentence out when more than half of its readers call nonsense, and not at half", () => {
    const play = one("walrus", 3, "Walrus lasagna turtle monkey soup.");
    const out = scoreSentence(play, [1, 2, 3], { 1: { type: "nonsense" }, 2: { type: "nonsense" }, 3: tap(play, "turtle") });
    expect([out.thrown, out.got]).toEqual([true, 0]);
    expect([out.from[1].reader, out.from[3].reader, out.from[3].result]).toEqual([1, 0, "thrown out"]);
    const kept = scoreSentence(play, [1, 2], { 1: { type: "nonsense" }, 2: tap(play, "walrus") });
    expect([kept.thrown, kept.from[1].result, kept.from[1].reader, kept.got]).toEqual([false, "fooled", 0, 3]);
  });

  it("pays the clean player for every tap, and a reader for calling clean", () => {
    const play: Play = { text: "The mayor waved at a passing zeppelin.", clean: true, codes: [] };
    const s = scoreSentence(play, [1, 2, 3], { 1: tap(play, "zeppelin"), 2: { type: "clean" }, 3: undefined });
    expect([s.from[1].result, s.from[1].writer, s.from[2].reader, s.from[3].result, s.got]).toEqual(["baited", 2, 2, "no guess", 2]);
    // Calling clean on a planted sentence scores nothing and counts as fooled.
    expect(scoreSentence(one("igloo", 3), [1], { 1: { type: "clean" } }).from[1]).toEqual({ result: "fooled", writer: 3, reader: 0 });
  });

  it("the double plant pays the sum doubled for a reader who taps neither, and nothing for one who taps either", () => {
    const play: Play = { text: "A walrus slipped out through the kitchen window.", clean: false, codes: [{ w: "walrus", v: 3 }, { w: "window", v: 1 }] };
    const s = scoreSentence(play, [1, 2, 3], { 1: tap(play, "walrus", "window"), 2: tap(play, "kitchen", "window"), 3: tap(play, "slipped", "kitchen") });
    expect(s.from[1]).toEqual({ result: "caught", writer: 0, reader: 3 });
    expect(s.from[2]).toEqual({ result: "caught one", writer: 0, reader: 1 });
    expect(s.from[3]).toEqual({ result: "fooled", writer: 8, reader: 0 });
  });

  it("a typed word pays what it is worth", () => {
    const play: Play = { text: "The spatula sat by the door all night.", clean: false, codes: [{ w: "spatula", v: 4, typed: true }] };
    expect(scoreSentence(play, [1, 2], {}).got).toBe(8);
  });

  it("gives the rival bonus to whoever fooled more, splits a tie, and gives none when nobody was fooled", () => {
    const s = (fooled: number) => ({ thrown: false, fooled, readers: 3, got: 0, from: {} });
    expect(rivalBonus([1, 2], { 1: s(2), 2: s(1) })).toEqual({ 1: 2 });
    expect(rivalBonus([1, 2, 3], { 1: s(2), 2: s(2), 3: s(0) })).toEqual({ 1: 1, 2: 1 });
    expect(rivalBonus([1, 2], { 1: s(0), 2: s(0) })).toEqual({});
  });

  it("names the best writers: the most kudos, all who tie, nobody at zero", () => {
    expect(bestWriters([{ id: 1, kudos: 2 }, { id: 2, kudos: 3 }, { id: 3, kudos: 3 }])).toEqual([2, 3]);
    expect(bestWriters([{ id: 1, kudos: 0 }])).toEqual([]);
  });
});

describe("a review", () => {
  it("lights wrong words first and the planted word last, and its time is the sum of its beats", () => {
    const play = one("pigeon", 2);
    const marks = { 1: tap(play, "door"), 2: tap(play, "pigeon"), 3: tap(play, "door"), 4: { type: "nonsense" } as Mark };
    const beats = beatsOf(play, scoreSentence(play, [1, 2, 3, 4], marks), marks);
    expect(beats.map((b) => b.k)).toEqual(["word", "face", "face", "verdict", "call", "word", "face", "verdict", "tally"]);
    expect(beats[3]).toEqual({ k: "verdict", i: wordsOf(play.text).indexOf("door"), right: false });
    expect(beats[7]).toMatchObject({ right: true });
    const { start, word, face, lastFace, verdict, call, tally } = PLANTED_REVIEW_MS;
    expect(reviewMs(beats)).toBe(start + 2 * word + face + 2 * lastFace + 2 * verdict + call + tally);
  });

  it("shows the planted word even when nobody tapped it, and one stamp for a thrown-out or clean sentence", () => {
    const play = one("pigeon", 2);
    expect(beatsOf(play, scoreSentence(play, [1], {}), {}).map((b) => b.k)).toEqual(["word", "verdict", "tally"]);
    const marks = { 1: { type: "nonsense" } as Mark, 2: tap(play, "door") };
    expect(beatsOf(play, scoreSentence(play, [1], marks), marks).map((b) => b.k)).toEqual(["thrown", "tally"]);
    const clean: Play = { text: "Nothing odd happened here at all.", clean: true, codes: [] };
    const taps = { 1: tap(clean, "odd") };
    expect(beatsOf(clean, scoreSentence(clean, [1], taps), taps).map((b) => b.k)).toEqual(["word", "face", "clean", "tally"]);
  });
});
