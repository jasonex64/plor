// npx vitest run docs/research/mocks/47a   (npm test runs it too)
import assert from "node:assert/strict";
import { test } from "vitest";
import "./rules.js";   // plain scripts, as the page loads them: they set globalThis.Overthrown, OverthrownBots and OverthrownContent
import "./bots.js";
import "./content.js";
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;

// A small list: six fruits on b, six on c, and a few others.
const LIST = [["banana", 0], ["blueberry", 0], ["cherry", 0], ["coconut", 0], ["blackberry", 0], ["boysenberry", 1], ["breadfruit", 1], ["bilberry", 1],
  ["cranberry", 0], ["clementine", 0], ["cantaloupe", 0], ["currant", 1], ["apple", 0, "red apple"], ["mango", 0], ["yuzu", 2], ["Açaí", 2]];
const at = (name) => LIST.findIndex((x) => x[0] === name);
const LISTS = Object.fromEntries("abcdefghij".split("").map((c) => [c, LIST]));
const topics = Object.keys(LISTS);
const start = (players, first = 0, seed = 1) => { const m = R.newMatch({ players, seed, topics, first }); R.startRound(m, LISTS); return m; };
const shot = (p, name, t = 1) => ({ p, i: at(name), t });

test("one king up to 8 players, two from 9, and the crowd split evenly", () => {
  for (let n = 3; n <= 16; n++) for (let seed = 1; seed <= 50; seed++) {
    const m = R.newMatch({ players: n, seed, topics });
    assert.equal(m.kings.length, n >= 9 ? 2 : 1);
    const crowds = m.kings.map((k) => R.crowd(m, k.side).length);
    assert.equal(crowds.reduce((a, b) => a + b) + m.kings.length, n);
    assert.ok(Math.max(...crowds) <= 7 && Math.max(...crowds) - Math.min(...crowds) <= 1);
  }
  assert.throws(() => R.newMatch({ players: 2, seed: 1, topics }));
  assert.throws(() => R.newMatch({ players: 17, seed: 1, topics }));
});

test("typed answers: capitals, accents, other names and one typo count; short words need to be exact", () => {
  for (const [text, name] of [["BANANA", "banana"], ["acai", "Açaí"], ["red apple", "apple"], ["bananna", "banana"], ["chrery", "cherry"], ["mngo", "mango"]])
    assert.equal(R.find(LIST, text), at(name), text);
  for (const text of ["", "yuz", "granite", "banan nna"]) assert.equal(R.find(LIST, text), -1, text);
});

test("the ramp: one wave and any letter, then two and six letters, then three and three, then one letter", () => {
  const lists = { ...C.lists }, m = R.newMatch({ players: 4, seed: 5, topics: Object.keys(lists), first: 0 });
  for (const [waves, letters] of [[1, 0], [2, 6], [3, 3], [3, 1], [3, 1]]) {
    R.startRound(m, lists);
    assert.deepEqual([m.kings[0].waves, m.kings[0].start.length], [waves, letters]);
    R.hide(m, m.kings[0], lists[m.topic]);
    while (!R.roundOver(m)) R.wave(m, lists[m.topic], []);
    R.endRound(m);
  }
  assert.equal(m.score[0], 2 + 4 + 6 + 6 + 6);
});

test("starting letters always leave common answers to find, whatever is forbidden", () => {
  for (let seed = 1; seed <= 60; seed++) for (const id of Object.keys(C.lists)) {
    const m = R.newMatch({ players: 4, seed, topics: Array(10).fill(id) }), k = m.kings[0];
    k.reign = seed % 4;
    while (k.curses.length < 5) R.curse(m, k, R.cards(m, k), []);
    R.startRound(m, C.lists);
    assert.ok(C.lists[id].filter((x, i) => x[1] < 2 && !R.problem(k, C.lists[id], i)).length >= R.N.findable, id);
  }
});

test("a king who names nothing gets a common answer that fits the rules", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const m = start(4, 0, seed), k = m.kings[0];
    k.curses.push({ id: "letter", letter: "a" });
    R.hide(m, k, LIST);
    assert.equal(LIST[k.answer][1], 0);
    assert.ok(!LIST[k.answer][0].includes("a"));
  }
});

test("shots pay their rarity whether they hit or not; a hit pays 5 more and costs the king a heart", () => {
  const m = start(4), [k] = m.kings;
  R.hide(m, k, LIST, at("yuzu"));
  R.wave(m, LIST, [shot(1, "banana"), shot(2, "breadfruit"), shot(3, "yuzu")]);
  assert.deepEqual(m.score, [0, 1, 2, 3 + 5]);
  assert.equal(k.hearts, 1);
  assert.deepEqual(k.missed.map((i) => LIST[i][0]), ["banana", "breadfruit"]);
  assert.ok(R.roundOver(m));
  assert.deepEqual([m.score[0], R.endRound(m)], [0, []]);   // found, so no pay for the wave, but still king
  assert.equal(m.kings[0].p, 0);
  assert.equal(m.kings[0].reign, 1);
});

test("a word that missed can't be thrown at that king again this round", () => {
  const m = start(4), [k] = m.kings;
  k.waves = 2;
  R.hide(m, k, LIST, at("yuzu"));
  R.wave(m, LIST, [shot(1, "banana")]);
  assert.match(R.shotProblem(k, LIST, at("banana")), /already thrown/);
  assert.throws(() => R.wave(m, LIST, [shot(2, "banana")]));
});

test("the last hit takes the throne: most hits this reign first, then the faster", () => {
  const fall = (before, shots) => {
    const m = start(5), [k] = m.kings;
    k.hearts = 1; k.hits = before;
    R.hide(m, k, LIST, at("mango"));
    R.wave(m, LIST, shots);
    return [R.endRound(m), m];
  };
  assert.equal(fall({}, [shot(1, "mango", 900), shot(2, "mango", 300), shot(3, "banana", 1)])[1].kings[0].p, 2);
  assert.equal(fall({ 1: 1 }, [shot(1, "mango", 900), shot(2, "mango", 300)])[1].kings[0].p, 1);
  const [events, m] = fall({ 3: 5 }, [shot(1, "mango", 900)]);   // hits without the last one don't count
  assert.deepEqual(events, [{ kind: "fell", king: 0, side: 0, heir: 1, own: true }]);
  assert.deepEqual(m.score, [0, 1 + 5 + 2, 0, 0, 0]);
  assert.deepEqual([m.kings[0].hearts, m.kings[0].reign, m.kings[0].curses], [2, 0, []]);
});

test("the shield: for one round, that player's shots bounce, still pay, and nobody learns if they were right", () => {
  const m = start(4), [k] = m.kings;
  R.hide(m, k, LIST, at("yuzu")); R.endRound(m);
  R.shield(m, m.kings[0], 1);
  assert.throws(() => R.shield(m, m.kings[0], 2), /spent/);
  R.startRound(m, LISTS);
  k.start = [];
  R.hide(m, k, LIST, at("mango"));
  const [e] = R.wave(m, LIST, [shot(1, "mango")]);
  assert.deepEqual([e.kind, k.hearts, m.score[1], k.missed], ["shield", 2, 1, []]);
  R.endRound(m); R.startRound(m, LISTS);
  assert.equal(m.kings[0].shield, null);
});

test("the trap: from the second wave, for that wave only; throwing it pays nothing and the king 2 each", () => {
  const m = start(4), [k] = m.kings;
  k.waves = 3;
  R.hide(m, k, LIST, at("mango"));
  assert.throws(() => R.trap(m, k, LIST, at("banana")), /first wave/);
  R.wave(m, LIST, [shot(1, "apple")]);
  assert.throws(() => R.trap(m, k, LIST, at("mango")), /own answer/);
  assert.throws(() => R.trap(m, k, LIST, at("apple")), /already thrown/);
  R.trap(m, k, LIST, at("banana"));
  R.wave(m, LIST, [shot(1, "banana"), shot(2, "banana"), shot(3, "cherry")]);
  assert.deepEqual(m.score, [2 + 2 + 2 + 2, 1, 0, 1]);   // two waves held and two traps
  assert.equal(k.trap, null);
});

test("three quarters locked in starts the last seconds", () => {
  assert.deepEqual([3, 4, 8, 16].map((n) => [...Array(n + 1).keys()].find((x) => R.rushed(x, n))), [3, 3, 6, 12]);
});

test("two kings raid each other once a round: one right guess hurts, two cancel", () => {
  const raid = (x, y, answers = ["mango", "yuzu"]) => {
    const m = start(16), [a, b] = m.kings;
    a.waves = b.waves = 2;
    R.hide(m, a, LIST, at(answers[0])); R.hide(m, b, LIST, at(answers[1]));
    R.raid(m, a, LIST, at(x)); R.raid(m, b, LIST, at(y));
    const kinds = R.wave(m, LIST, []).map((e) => e.kind);
    assert.deepEqual(R.wave(m, LIST, []), []);   // no second raid in the round's later waves
    return [kinds, a.hearts, b.hearts, m.score[a.p], m.score[b.p]];
  };
  assert.deepEqual(raid("yuzu", "banana"), [["hit", "raid"], 2, 1, 5 + 4, 0]);
  assert.deepEqual(raid("banana", "mango"), [["raid", "hit"], 1, 2, 0, 5 + 4]);
  assert.deepEqual(raid("yuzu", "mango"), [["clash", "clash"], 2, 2, 4, 4]);
  assert.deepEqual(raid("mango", "mango", ["mango", "mango"]), [["clash", "clash"], 2, 2, 4, 4]);   // both hid the same word
  assert.deepEqual(raid("banana", "cherry"), [["raid", "raid"], 2, 2, 4, 4]);
});

test("a king felled only by the other king is followed by their own crowd: most hits, then the lowest score", () => {
  for (const [hits, scores, want] of [[1, [9, 9], 0], [0, [9, 4], 1]]) {
    const m = start(16), [a, b] = m.kings, [x, y, ...rest] = R.crowd(m, b.side);
    b.hearts = 1; if (hits) b.hits = { [x]: 1 };
    for (const p of rest) m.score[p] = 20;
    m.score[x] = scores[0]; m.score[y] = scores[1];
    R.hide(m, a, LIST, at("mango")); R.hide(m, b, LIST, at("yuzu"));
    R.raid(m, a, LIST, at("yuzu"));
    R.wave(m, LIST, []);
    R.endRound(m);
    assert.equal(m.kings[1].p, [x, y][want]);
    assert.equal(m.kings[1].side, b.side);
  }
});

test("a crowd whose king is done for the round still scores, and can't hit the other king", () => {
  const m = start(16), [a, b] = m.kings, [x] = R.crowd(m, a.side);
  b.waves = 2;
  R.hide(m, a, LIST, at("mango")); R.hide(m, b, LIST, at("yuzu"));
  R.wave(m, LIST, []);
  assert.ok(!R.roundOver(m));
  const [e] = R.wave(m, LIST, [shot(x, "yuzu")]);
  assert.deepEqual([e.kind, m.score[x], b.hearts], ["late", 3, 2]);
});

test("curses: the most voted card wins, they stack without repeating, and a new king starts clean", () => {
  const m = start(4), [k] = m.kings, deck = R.cards(m, k);
  assert.equal(deck.length, 3);
  assert.equal(R.curse(m, k, deck, [1, 1, 2]), deck[1]);
  while (R.cards(m, k).length) R.curse(m, k, R.cards(m, k), []);
  assert.deepEqual(k.curses.map((c) => c.id).sort(), ["hurry", "letter", "letter", "lips", "mouth"]);
  assert.equal(new Set(R.bans(k)).size, 2);
  k.answer = at("breadfruit");
  assert.deepEqual(R.tells(k, LIST), { tier: 1, size: 10 });
  assert.equal(R.hideSecs(k), 15);
});

// Bots play whole matches. The page plays by the same calls in the same order.
export function play(players, seed, first) {
  const m = R.newMatch({ players, seed, topics: Object.keys(C.lists), first }), log = { reigns: [], found: [], waves: 0, kings: new Set(m.kings.map((k) => k.p)), before: null };
  while (!R.matchOver(m)) {
    if (m.round === m.rounds - 1) log.before = m.score.slice();
    R.startRound(m, C.lists);
    const list = C.lists[m.topic], known = m.score.map(() => B.know(m, list)), reign = m.kings.map((k) => k.reign);
    for (const k of m.kings) R.hide(m, k, list, B.hide(m, k, list, known[k.p]));
    if (m.kings.length === 2) m.kings.forEach((k, i) => R.raid(m, k, list, B.guess(m, m.kings[1 - i], list, known[k.p])));
    while (!R.roundOver(m)) {
      if (m.wave) for (const k of m.kings) if (R.open(m, k)) R.trap(m, k, list, B.trap(m, k, list, known[k.p]));
      const shots = known.flatMap((kn, p) => { if (R.isKing(m, p)) return []; const i = B.shoot(m, p, list, kn); return i === null ? [] : [{ p, i, t: Math.floor(R.roll(m) * 20000) }]; });
      R.wave(m, list, shots); log.waves++;
    }
    m.kings.forEach((k, i) => log.found.push([reign[i], k.found !== null]));
    for (const e of R.endRound(m)) if (e.kind === "fell") { log.kings.add(e.heir); log.reigns.push(reign[e.side] + 1); }
    for (const k of m.kings) if (k.reign && !R.matchOver(m)) {
      const deck = R.cards(m, k);
      const p = B.shield(m, k);
      if (p !== null) R.shield(m, k, p);
      if (deck.length) R.curse(m, k, deck, R.crowd(m, k.side).map(() => B.vote(m, deck)));
    }
  }
  return { m, log };
}

test("bots finish whole matches at every size, and the same seed plays the same match", () => {
  for (const n of [3, 4, 8, 9, 13, 16]) for (let seed = 1; seed <= 5; seed++) {
    const { m } = play(n, seed);
    assert.equal(m.round, R.N.rounds);
    assert.ok(m.kings.every((k) => k.hearts > 0 && k.hearts <= R.N.hearts));
    assert.ok(m.score.every((s) => Number.isInteger(s) && s >= 0));
  }
  assert.deepEqual(play(16, 7).m, play(16, 7).m);
}, 30_000);
