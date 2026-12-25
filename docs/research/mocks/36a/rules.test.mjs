// npx vitest run docs/research/mocks/36a   (npm test runs it too)
import assert from "node:assert/strict";
import { test } from "vitest";
import "./rules.js";   // a plain script, as the page loads it: it sets globalThis.Planted
import "./content.js"; // sets globalThis.PlantedContent
const R = globalThis.Planted, C = globalThis.PlantedContent;
const ids = (n) => [...Array(n).keys()];
const tap = (...taps) => ({ type: "tap", taps });
const one = (w, v, text) => ({ text: text || "A " + w + " sat by the door.", clean: false, codes: [{ w, v }] });

test("groups: pairs, one trio when odd, everyone once, at 4 to 8 players, 200 seeds", () => {
  for (let n = 4; n <= 8; n++) for (let seed = 1; seed <= 200; seed++) {
    const g = R.groupsFor(ids(n), R.rng(seed));
    assert.deepEqual(g.flat().sort(), ids(n));
    assert.equal(g.filter((x) => x.length === 3).length, n % 2);
    assert.ok(g.every((x) => x.length === 2 || x.length === 3));
  }
  assert.throws(() => R.groupsFor(ids(3), R.rng(1)));
});

test("the hand-picked round: everyone is given a word by someone else in their group, each giver once", () => {
  for (const group of [[4, 7], [1, 2, 3]]) {
    const givers = group.map((p) => R.giverOf(group, p));
    assert.deepEqual(givers.slice().sort(), group.slice().sort());
    group.forEach((p, i) => assert.notEqual(givers[i], p));
  }
});

test("the clean player is never the one from the round before", () => {
  for (let seed = 1; seed <= 300; seed++) {
    const rand = R.rng(seed), a = R.pickClean(ids(4), rand, []), b = R.pickClean(ids(4), rand, [a]);
    assert.notEqual(a, b);
  }
});

test("a sentence: needs its word whole, a real length, and not too long", () => {
  assert.equal(R.problem("The walrus slept on the pier.", ["walrus"], false), null);
  assert.equal(R.problem("The WALRUS slept on the pier.", ["walrus"], false), null);
  assert.equal(R.problem("The walruses slept on the pier.", ["walrus"], false), null);
  assert.match(R.problem("The seal slept on the pier.", ["walrus"], false), /needs the word walrus/);
  assert.match(R.problem("Walrus pier.", ["walrus"], false), /whole sentence/);
  assert.match(R.problem("The walrus " + "slept ".repeat(30), ["walrus"], false), /Too long/);
  assert.match(R.problem("The walrus slept on the pier.", ["walrus", "kazoo"], true), /kazoo/);
});

test("pieces put the sentence back together and only words can be tapped", () => {
  const text = "Well, the baker's dog ate 3 pies!";
  const ps = R.pieces(text);
  assert.equal(ps.map((x) => x.t).join(""), text);
  assert.deepEqual(R.words(text), ["well", "the", "baker's", "dog", "ate", "pies"]);
});

test("a plain round: a catch pays the guesser 1, a miss pays the writer the word's value, the better fooler gets 2", () => {
  const groups = [[0, 1], [2, 3]];
  const plays = { 0: one("walrus", 3), 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2) };
  const guesses = {
    2: { 0: tap("walrus"), 1: tap("door") },
    3: { 0: tap("door"), 1: tap("door") },
    0: { 2: tap("pigeon"), 3: tap("ladder") },
    1: { 2: tap("pigeon") }               // 1 never guessed 3: a miss
  };
  const { points, by } = R.scoreRound(groups, plays, guesses);
  assert.equal(by[0].got, 3); assert.equal(by[1].got, 2);
  assert.equal(by[1].rival, 2); assert.equal(by[0].rival, 0);   // 1 fooled both, 0 fooled one
  assert.equal(by[2].share, 0); assert.equal(by[3].share, 0.5); assert.equal(by[3].rival, 2);
  assert.deepEqual(points, { 0: 3 + 2, 1: 2 + 2 + 1, 2: 1, 3: 2 + 2 });
});

test("a tie for the bigger share pays 1 each, and nobody fooled pays no one", () => {
  const groups = [[0, 1], [2, 3]];
  const plays = { 0: one("walrus", 3), 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2) };
  const guesses = { 2: { 0: tap("door"), 1: tap("door") }, 3: { 0: tap("door"), 1: tap("door") }, 0: { 2: tap("pigeon"), 3: tap("ladder") }, 1: { 2: tap("pigeon"), 3: tap("ladder") } };
  const { by } = R.scoreRound(groups, plays, guesses);
  assert.equal(by[0].rival, 1); assert.equal(by[1].rival, 1);
  assert.equal(by[2].rival, 0); assert.equal(by[3].rival, 0);
});

test("the clean player is paid for every tap, and a clean call pays the guesser; a clean call on a planted word is a miss", () => {
  const groups = [[0, 1], [2, 3]];
  const plays = { 0: { text: "A suspicious zeppelin sat by the door.", clean: true, codes: [] }, 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2) };
  const guesses = { 2: { 0: tap("zeppelin"), 1: { type: "clean" } }, 3: { 0: { type: "clean" }, 1: tap("window") }, 0: {}, 1: {} };
  const { points, by } = R.scoreRound(groups, plays, guesses);
  assert.equal(by[0].got, 2); assert.equal(by[0].from[2].result, "baited"); assert.equal(by[0].from[3].guesser, 2);
  assert.equal(by[1].from[2].result, "fooled"); assert.equal(by[1].got, 1);
  assert.equal(points[3], 2 + 1 + 4 + 1);   // a clean call, a catch, two guessers who never guessed (2 each), and the tie with 2
});

test("nonsense: thrown out only when over half the guessers call it", () => {
  const groups = [[0, 1], [2, 3], [4, 5]];
  const plays = { 0: one("walrus", 3, "walrus soup turtle monkey"), 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2), 4: one("kazoo", 3), 5: one("river", 1) };
  const call = { type: "nonsense" };
  let r = R.scoreRound(groups, plays, { 2: { 0: call }, 3: { 0: call }, 4: { 0: tap("walrus") }, 5: { 0: tap("soup") } });
  assert.equal(r.by[0].thrown, false); assert.equal(r.by[0].got, 3 * 3);       // two of four is not over half: three misses
  r = R.scoreRound(groups, plays, { 2: { 0: call }, 3: { 0: call }, 4: { 0: call }, 5: { 0: tap("soup") } });
  assert.equal(r.by[0].thrown, true); assert.equal(r.by[0].got, 0); assert.equal(r.by[0].share, 0);
  assert.equal(r.by[0].from[2].guesser, 1); assert.equal(r.by[0].from[5].guesser, 0);
});

test("the double plant: pays the writer only when a guesser taps neither word", () => {
  const groups = [[0, 1], [2, 3]];
  const dbl = { text: "The walrus played a kazoo by the door.", clean: false, codes: [{ w: "walrus", v: 3 }, { w: "kazoo", v: 2 }] };
  const plays = { 0: dbl, 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2) };
  let r = R.scoreRound(groups, plays, { 2: { 0: tap("door", "played") }, 3: { 0: tap("walrus", "door") } });
  assert.equal(r.by[0].got, (3 + 2) * 2); assert.equal(r.by[0].from[3].guesser, 1); assert.equal(r.by[0].from[3].result, "caught one");
  r = R.scoreRound(groups, plays, { 2: { 0: tap("kazoo", "walrus") }, 3: { 0: tap("walrus", "door") } });
  assert.equal(r.by[0].got, 0); assert.equal(r.by[0].from[2].guesser, 3);
});

test("a code word may take one ending, with the usual spelling changes, and nothing else", () => {
  const yes = [["light", "lights"], ["light", "lighting"], ["bright", "brightly"], ["eat", "eating"], ["bake", "baking"], ["bake", "baked"], ["run", "running"],
    ["carry", "carried"], ["happy", "happily"], ["yodel", "yodelled"], ["box", "boxes"], ["grumpy", "grumpier"], ["Walrus", "WALRUSES"], ["wobble", "wobbled"]];
  const no = [["eat", "ate"], ["light", "delight"], ["light", "lightsaber"], ["car", "carpet"], ["plant", "plan"], ["lights", "light"], ["run", "runnings"]];
  for (const [c, w] of yes) assert.ok(R.matches(c, w), c + " " + w);
  for (const [c, w] of no) assert.ok(!R.matches(c, w), c + " " + w);
});

test("tapping a word with an ending catches the code word", () => {
  const r = R.scoreRound([[0, 1], [2, 3]], { 0: one("wobble", 2, "The table wobbled all through the long dinner."), 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2) }, { 2: { 0: tap("wobbled") }, 3: { 0: tap("table") } });
  assert.equal(r.by[0].from[2].result, "caught"); assert.equal(r.by[0].got, 2);
});

test("a typed word is one word of letters, 3 to 14 long", () => {
  assert.equal(R.customProblem("spatula"), null);
  assert.equal(R.customProblem(" Spatula "), null);
  assert.match(R.customProblem("two words"), /One word/);
  assert.match(R.customProblem("r2d2"), /One word/);
  assert.match(R.customProblem("ox"), /Between/);
  assert.match(R.customProblem("a".repeat(15)), /Between/);
});

test("the end: a point per kudos, and the most kudos is the best writer", () => {
  assert.deepEqual(R.finalScores([10, 12, 9], [2, 0, 3]), [12, 12, 12]);
  assert.deepEqual(R.bestWriters([2, 0, 3]), [2]);
  assert.deepEqual(R.bestWriters([3, 0, 3]), [0, 2]);
  assert.deepEqual(R.bestWriters([0, 0, 0]), []);
});

test("a typed word pays 4 for each reader it gets past", () => {
  const r = R.scoreRound([[0, 1], [2, 3]], { 0: one("spatula", R.N.customValue), 1: one("window", 1), 2: one("pigeon", 2), 3: one("ladder", 2) }, { 2: { 0: tap("door") }, 3: { 0: tap("spatula") } });
  assert.equal(r.by[0].got, 4);
});

test("the mock's own sentences all pass the rules and hold their words", () => {
  const seen = new Set();
  for (const [r, list] of Object.entries(C.passages)) for (const p of list) {
    assert.equal(p.gaps.length, 2, p.head);
    assert.ok(p.body.includes("{A}") && p.body.includes("{B}"), p.head);
    for (const gap of p.gaps) {
      for (const s of gap.plants) {
        assert.equal(R.problem(s.t, s.w, r === "3"), null, s.t);
        assert.equal(s.w.length, r === "3" ? 2 : 1, s.t);
        assert.ok(s.v.every((v) => R.N.values.includes(v)), s.t);
        assert.ok(!seen.has(s.t)); seen.add(s.t);
      }
      if (r === "2") assert.deepEqual(gap.plants.map((s) => s.v[0]), [1, 2, 3], p.head);
      if (r !== "1") assert.equal(R.problem(gap.clean, [], r === "3"), null, gap.clean);
    }
  }
  assert.ok(C.bank.every((tier) => tier.length >= 10));
});
