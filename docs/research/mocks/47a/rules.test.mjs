// npx vitest run docs/research/mocks/47a   (npm test runs it too)
import assert from "node:assert/strict";
import { test } from "vitest";
import "./rules.js";   // plain scripts, as the page loads them: they set globalThis.Overthrown, OverthrownBots and OverthrownContent
import "./bots.js";
import "./content.js";
import { play } from "./sim.mjs";
const R = globalThis.Overthrown, C = globalThis.OverthrownContent;

// A small list: six fruits on b, six on c, and a few others.
const LIST = [["banana", 0], ["blueberry", 0], ["cherry", 0], ["coconut", 0], ["blackberry", 0], ["boysenberry", 1], ["breadfruit", 1], ["bilberry", 1],
  ["cranberry", 0], ["clementine", 0], ["cantaloupe", 0], ["currant", 1], ["apple", 0, "red apple"], ["mango", 0], ["yuzu", 2], ["Açaí", 2]];
const at = (name) => LIST.findIndex((x) => x[0] === name);
const LONG = Object.keys(C.lists).filter((t) => !C.strict.includes(t));   // the researched lists
const LISTS = Object.fromEntries("abcdefghij".split("").map((c) => [c, LIST]));
const topics = Object.keys(LISTS);
const start = (players, first = 0, seed = 1) => { const m = R.newMatch({ players, seed, topics, first }); R.startRound(m, LISTS); return m; };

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

test("a player can ask to start as a king, or in a crowd", () => {
  for (const n of [3, 8, 9, 10, 16]) for (let seed = 1; seed <= 100; seed++) {
    assert.ok(R.isKing(R.newMatch({ players: n, seed, topics, first: 0 }), 0));
    assert.ok(!R.isKing(R.newMatch({ players: n, seed, topics, last: 0 }), 0), `${n} players, seed ${seed}`);
  }
});

test("typed answers: capitals, accents, other names and one typo count; short words need to be exact", () => {
  for (const [text, name] of [["BANANA", "banana"], ["acai", "Açaí"], ["red apple", "apple"], ["bananna", "banana"], ["chrery", "cherry"], ["mngo", "mango"]])
    assert.equal(R.find(LIST, text), at(name), text);
  for (const text of ["", "yuz", "granite", "banan nna"]) assert.equal(R.find(LIST, text), -1, text);
});

// A round with one king who hides `answer`, with the bounties and the twist set by hand.
const BOUNTIES = [{ kind: "start", x: "b", once: 1, pay: 1 }, { kind: "double", once: 3, pay: 3 }];
const hid = (players, answer, { twist = null, seed = 1 } = {}) => {
  const m = start(players, 0, seed), [k] = m.kings;
  m.twist = twist; m.quests = m.score.map(() => null); m.bounties = BOUNTIES.map((b) => ({ ...b }));
  R.hide(m, k, LIST, at(answer));
  return [m, k];
};
const shot = (p, names, call = null) => ({ p, is: [].concat(names).map(at), call });

test("every second round has a twist, none twice, and the match ends on the last stand", () => {
  for (const [rounds, at_] of [[4, [2]], [6, [2, 4]], [8, [2, 4, 6]], [10, [2, 4, 6, 8]]]) for (let seed = 1; seed <= 30; seed++) {
    const { twists } = R.newMatch({ players: 5, seed, rounds, topics });
    assert.deepEqual(Object.keys(twists).map(Number), [...at_, rounds]);
    assert.equal(twists[rounds], "last");
    assert.equal(new Set(Object.values(twists)).size, at_.length + 1);
  }
});

test("the ramp: 1, 2, then 3 throws each; one more with extra ammo; a tall tale has at least 2", () => {
  const m = R.newMatch({ players: 4, seed: 5, topics, first: 0 }), [k] = m.kings;
  m.twists = {};
  const seen = [], paid = [];
  for (let i = 0; i < 5; i++) { const had = m.score[0]; R.startRound(m, LISTS); m.bounties = []; seen.push(k.throws); R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m); paid.push(m.score[0] - had); }
  assert.deepEqual(seen, [1, 2, 3, 3, 3]);
  assert.deepEqual(paid, [2, 4, 6, 8, 8]);   // still being king pays more the longer it lasts
  k.curse = { id: "ammo" }; R.startRound(m, LISTS);
  assert.equal(k.throws, 4);
  const t = R.newMatch({ players: 4, seed: 5, topics, first: 0 });
  t.twists = { 1: "tale" }; R.startRound(t, LISTS);
  assert.equal(t.kings[0].throws, 2);
});

test("every question gets an easy bounty and a narrow one, whatever letter is forbidden", () => {
  for (const id of LONG) for (let seed = 1; seed <= 40; seed++) {
    const m = R.newMatch({ players: 4, seed, topics: Array(8).fill(id) }), list = C.lists[id], [k] = m.kings;
    m.twists = {};
    k.curse = { id: "letter", letter: "aiorstln"[seed % 8] };
    R.startRound(m, C.lists);
    const fit = m.bounties.map((b) => list.filter((x, i) => x[1] === 0 && !R.problem(m, k, list, i) && R.fits(b, list, i)).length);
    assert.notEqual(m.bounties[0].kind, m.bounties[1].kind);
    assert.ok(fit[0] >= 5 && fit[1] >= 3 && fit[1] <= 14, `${id} ${JSON.stringify(k.curse)} ${JSON.stringify(m.bounties)} ${fit}`);
  }
});

test("a king who names nothing gets a common answer that fits the rules", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const m = start(4, 0, seed), [k] = m.kings;
    k.curse = { id: "letter", letter: "a" };
    R.hide(m, k, LIST);
    assert.equal(LIST[k.answer][1], 0);
    assert.ok(!LIST[k.answer][0].includes("a"));
    assert.throws(() => R.hide(m, k, LIST, at("banana")), /letter A/);
  }
});

test("every word does 1 damage and pays its player 1, however rare; the king is paid for standing and for the bounty", () => {
  const [m, k] = hid(4, "cherry");   // a double letter
  k.throws = 2;
  R.land(m, LIST, [shot(1, ["banana", "yuzu"]), shot(2, "mango"), shot(3, [])]);
  assert.deepEqual(m.score, [2 + 3, 2, 1, 0]);
  assert.deepEqual([k.full, k.health], [3 * 8, 24 - 3]);
  assert.deepEqual(R.endRound(m), []);
  assert.deepEqual([k.reign, k.health], [1, 21]);   // health stays down between rounds
});

test("the king's answer does 6 and the king's bounty more, doubled if the king doubled it; the king loses the bounty, not the pay for standing", () => {
  for (const [perk, stake] of [[null, 4], ["double", 8]]) {
    const [m, k] = hid(4, "blueberry");   // both bounties
    k.perk = perk; k.throws = 2; k.health = k.full = 100;
    R.land(m, LIST, [shot(1, "blueberry"), shot(2, ["mango", "blueberry"]), shot(3, "mango")]);
    assert.deepEqual(m.score, [2, 6 + stake, 6 + stake + 1, 1]);
    assert.equal(k.health, 100 - 2 * (6 + stake) - 2);
  }
});

test("upgrades add to the words they name, for that player only, and to the king's answer too", () => {
  const add = (ups, name, crit = false) => { const [m] = hid(4, "mango"); m.upgrades[1] = ups; return R.damage(m, 1, LIST, at(name), crit) - (crit ? 6 : 1); };
  assert.equal(add([{ id: "common" }], "apple"), 1); assert.equal(add([{ id: "common" }], "yuzu"), 0);
  assert.equal(add([{ id: "deep" }], "yuzu"), 2); assert.equal(add([{ id: "deep" }], "apple"), 0);
  assert.equal(add([{ id: "piece", x: "an" }], "banana"), 3); assert.equal(add([{ id: "piece", x: "an" }], "apple"), 0);
  assert.equal(add([{ id: "long" }], "blackberry"), 1); assert.equal(add([{ id: "long" }], "banana"), 0);
  assert.equal(add([{ id: "words" }], "banana"), 0);
  assert.equal(add([{ id: "greedy" }], "banana"), 2); assert.equal(add([{ id: "greedy" }], "mango"), 0);
  assert.equal(add([{ id: "sharp" }], "mango", true), 5); assert.equal(add([{ id: "sharp" }], "mango"), 0);
  assert.equal(add([{ id: "common" }, { id: "piece", x: "an" }], "banana"), 4);
  const [m, k] = hid(4, "mango");
  m.upgrades[1] = [{ id: "common" }];
  R.land(m, LIST, [shot(1, "apple"), shot(2, "apple")]);
  assert.deepEqual([m.score[1], m.score[2], k.full - k.health], [2, 1, 3]);
});

test("three upgrades are offered, never one the player has", () => {
  const m = start(4);
  for (let i = 0; i < 5; i++) { const ups = R.upgrades(m, 1); assert.equal(new Set(ups.map((u) => u.id)).size, 3); R.upgrade(m, 1, ups[0]); }
  assert.equal(new Set(m.upgrades[1].map((u) => u.id)).size, 5);
  assert.deepEqual(m.upgrades[2], []);
});

test("the king's defence: armor takes 1 off each word, patching up gives a quarter back, copycats pay the king", () => {
  const [m, k] = hid(4, "mango");
  k.perk = "armor";
  R.land(m, LIST, [shot(1, "apple"), shot(2, "mango")]);
  assert.deepEqual([m.score[1], m.score[2], k.full - k.health], [0, 5, 5]);
  k.health = 10; R.perk(m, k, "heal"); assert.equal(k.health, 16);
  k.health = 23; R.perk(m, k, "heal"); assert.equal(k.health, 24);
  k.lastPerk = null;
  for (let i = 0; i < 20; i++) assert.ok(!R.perks(m, k).includes("heal"));   // nothing to patch up
  const [c, q] = hid(4, "mango");
  q.perk = "copy";
  R.land(c, LIST, [shot(1, "apple"), shot(2, "apple"), shot(3, "yuzu")]);
  assert.deepEqual(c.score, [2 + 2, 1, 1, 1]);
});

test("nobody throws more words than they have, or the same word twice, and a king doesn't throw with the crowd", () => {
  const [m] = hid(4, "mango");
  assert.throws(() => R.land(m, LIST, [shot(1, ["apple", "yuzu"])]));
  m.kings[0].throws = 2;
  assert.throws(() => R.land(m, LIST, [shot(1, ["apple", "apple"])]));
  assert.throws(() => R.land(m, LIST, [shot(0, "apple")]));
});

test("whoever empties the health bar takes the throne, the king's answer landing last, and everyone still scores", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const [m, k] = hid(5, "mango", { seed });
    k.health = 5;
    const order = R.land(m, LIST, [shot(1, "mango"), shot(2, "apple"), shot(3, "banana"), shot(4, "apple")]).map((e) => e.p);
    assert.equal(order[3], 1);
    assert.deepEqual([k.health, k.down], [0, 1]);
    assert.deepEqual(R.endRound(m), [{ king: 0, side: 0, heir: 1, own: true, pts: 2 }]);
    assert.deepEqual(m.score, [0, 6 + 2, 1, 1, 1]);
    assert.deepEqual([m.kings[0].p, m.kings[0].reign, m.kings[0].health], [1, 0, 4 * 8]);
  }
  const [m, k] = hid(5, "mango");   // without the king's answer: the word that gets there first
  k.health = 2;
  const order = R.land(m, LIST, [1, 2, 3, 4].map((p) => shot(p, "apple"))).map((e) => e.p);
  assert.equal(k.down, order[1]);
});

test("the shield: that player's words cost the king nothing for one round, but still pay the player", () => {
  const m = start(4), [k] = m.kings;
  R.hide(m, k, LIST, at("yuzu")); R.land(m, LIST, []); R.endRound(m);
  assert.throws(() => R.perk(m, k, "shield", 0), /in your crowd/);
  m.twists = {};
  R.perk(m, k, "shield", 1);
  R.startRound(m, LISTS); m.quests = [];
  R.hide(m, k, LIST, at("mango"));
  const [e] = R.land(m, LIST, [shot(1, ["mango", "apple"])]);
  assert.deepEqual([e.words.map((w) => w.kind), k.health, m.score[1]], [["shield", "shield"], k.full, 2]);
  R.endRound(m);
  assert.equal(k.shield, null);
});

test("the trap: throwing it pays nothing and the king 2 a player; never the king's own answer", () => {
  const [m, k] = hid(4, "mango");
  assert.throws(() => R.trap(m, k, at("mango")), /own answer/);
  R.trap(m, k, at("banana"));
  R.land(m, LIST, [shot(1, "banana"), shot(2, "banana"), shot(3, "cherry")]);
  assert.deepEqual(m.score, [2 + 2 + 2, 0, 0, 1]);
});

test("tall tale: two true clues and two lies; a right call pays the caller, a wrong one the king, no call nobody", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const [m, k] = hid(4, "clementine", { seed, twist: "tale" }), clues = R.clues(m, k, LIST);
    assert.equal(clues.length, 4);
    for (const c of clues) assert.equal(c.real, c.kind === "start" ? c.x === "c" : c.x === 10);
    assert.equal(clues.filter((c) => c.real).length, 2);
  }
  const [m, k] = hid(4, "mango", { twist: "tale" });
  k.clue = { kind: "start", x: "b", real: false };
  R.land(m, LIST, [shot(1, [], false), shot(2, [], true), shot(3, [], null)]);
  assert.deepEqual(m.score, [2 + 2, 2, 0, 0]);
});

test("gold rush: the bounties triple and the king has to fit one; the double perk adds it once more", () => {
  const m = R.newMatch({ players: 4, seed: 3, topics, first: 0 }), [k] = m.kings;
  m.twists = { 1: "gold" }; k.perk = "double";
  R.startRound(m, LISTS);
  assert.deepEqual(m.bounties.map((b) => b.pay), [3, 9]);
  m.bounties[0] = { ...m.bounties[0], kind: "start", x: "b" }; m.bounties[1] = { ...m.bounties[1], kind: "double" };
  assert.throws(() => R.hide(m, k, LIST, at("mango")), /bounty/);
  R.hide(m, k, LIST);
  const got = m.bounties.reduce((n, b) => n + (R.fits(b, LIST, k.answer) ? b.once * 4 : 0), 0);
  R.land(m, LIST, []);
  assert.ok(got > 0);
  assert.equal(m.score[0], 2 + got);
});

test("last stand: damage and every point count double", () => {
  const m = R.newMatch({ players: 4, seed: 3, topics, first: 0 }), [k] = m.kings;
  m.twists = { 1: "last" };
  R.startRound(m, LISTS);
  m.bounties = BOUNTIES; m.quests = [];
  R.hide(m, k, LIST, at("banana"));
  R.trap(m, k, at("apple"));
  k.health = 15;
  R.land(m, LIST, [shot(1, "banana"), shot(2, "yuzu"), shot(3, "apple")]);
  assert.equal(k.health, 0);
  R.endRound(m);
  assert.deepEqual(m.score, [2 * 2, 2 * (6 + 1 + 2), 2, 0]);
  assert.equal(m.kings[0].p, 1);
});

test("king strikes back: the found pay the king 2 each, the hidden get 2 and their bounty, and the king loses no health", () => {
  const m = start(5), [k] = m.kings;
  m.bounties = BOUNTIES;
  assert.deepEqual([3, 4, 5, 8, 16].map((n) => R.hunts(start(n), start(n).kings[0])), [3, 3, 4, 5, 5]);
  R.strike(m, LIST, [{ p: 1, i: at("apple") }, { p: 2, i: at("mango") }, { p: 3, i: at("banana") }, { p: 4, i: null }], [[at("apple"), at("yuzu")]]);
  assert.deepEqual(m.score, [2, 0, 2, 3, 0]);
  assert.equal(k.health, k.full);
  assert.throws(() => R.strike(m, LIST, [], [[0, 1, 2, 3, 4]]));
  assert.throws(() => R.strike(m, LIST, [], [[0, 0]]));
});

test("three quarters locked in starts the last seconds", () => {
  assert.deepEqual([3, 4, 8, 16].map((n) => [...Array(n + 1).keys()].find((x) => R.rushed(x, n))), [3, 3, 6, 12]);
});

test("two kings attack each other once a round: one right guess hurts, two cancel", () => {
  const raid = (x, y, answers = ["mango", "yuzu"]) => {
    const m = start(16), [a, b] = m.kings;
    m.bounties = BOUNTIES;
    R.hide(m, a, LIST, at(answers[0])); R.hide(m, b, LIST, at(answers[1]));
    R.raid(m, a, at(x)); R.raid(m, b, at(y));
    assert.throws(() => R.trap(m, a, at("banana")));
    return [R.land(m, LIST, []).map((e) => e.words[0].kind).sort(), a.full - a.health, b.full - b.health, m.score[a.p], m.score[b.p]];
  };
  assert.deepEqual(raid("yuzu", "banana"), [["crit", "miss"], 0, 5, 5 + 2, 2]);
  assert.deepEqual(raid("banana", "mango"), [["crit", "miss"], 5, 0, 2, 5 + 2]);
  assert.deepEqual(raid("yuzu", "mango"), [["clash", "clash"], 0, 0, 2, 2]);
  assert.deepEqual(raid("mango", "mango", ["mango", "mango"]), [["clash", "clash"], 0, 0, 2, 2]);   // both hid the same word
  assert.deepEqual(raid("apple", "cherry"), [["miss", "miss"], 0, 0, 2, 2]);
});

test("a king felled only by the other king is followed by their own crowd: most damage, then the lowest score", () => {
  for (const [hits, scores, want] of [[1, [9, 9], 0], [0, [9, 4], 1]]) {
    const m = start(16), [a, b] = m.kings, [x, y, ...rest] = R.crowd(m, b.side);
    b.health = 1; if (hits) b.dealt = { [x]: 1 };
    for (const p of rest) m.score[p] = 20;
    m.score[x] = scores[0]; m.score[y] = scores[1];
    R.hide(m, a, LIST, at("mango")); R.hide(m, b, LIST, at("yuzu"));
    R.raid(m, a, at("yuzu"));
    R.land(m, LIST, []);
    const [e] = R.endRound(m);
    assert.deepEqual([m.kings[1].p, m.kings[1].side, e.pts], [[x, y][want], b.side, 0]);
  }
});

test("curses: a new king has none, the most voted card wins, it lasts one round, and none comes before a twist", () => {
  const m = start(4), [k] = m.kings;
  m.twists = { 3: "tale" };
  assert.deepEqual(R.curses(m, k), []);
  R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m);
  const deck = R.curses(m, k);
  assert.equal(new Set(deck.map((c) => c.id)).size, 3);
  assert.equal(R.vote(m, k, deck, [1, 1, 2], ["a"]), deck[1]);
  assert.equal(k.curse, deck[1]);
  R.startRound(m, LISTS); R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m);
  assert.equal(k.curse, null);
  assert.deepEqual(R.curses(m, k), []);   // a twist is next
  m.twists = {}; assert.equal(R.curses(m, k).length, 3);
  k.answer = at("breadfruit"); m.bounties = BOUNTIES;
  k.curse = { id: "mouth" }; assert.deepEqual(R.tells(m, k, LIST), { size: 10 });
  k.curse = { id: "lips" }; assert.deepEqual(R.tells(m, k, LIST), { greedy: [true, false] });
  k.curse = { id: "hurry" }; assert.equal(R.writeSecs(k), R.N.writeSecs / 2);
});

test("a strict question: a short list comes next, once, and the question it pushed back comes after it", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const m = R.newMatch({ players: 16, seed, topics: LONG }), [next, after] = m.topics.slice(0, 2), deck = [{ id: "strict" }];
    R.perk(m, m.kings[0], "pick", after);   // perks first, as in a break
    for (const k of m.kings) R.vote(m, k, deck, [], C.strict);   // both crowds want one: still one question
    assert.ok(C.strict.includes(m.topics[0]));
    assert.deepEqual(m.topics.slice(1, 3), [after, next]);
    R.startRound(m, C.lists);
    assert.ok(m.bounties.length === 2 && C.lists[m.topic].length <= 12);
    for (const k of m.kings) { R.hide(m, k, C.lists[m.topic]); assert.equal(R.whisper(m, k, C.lists[m.topic]).length, 3); }
  }
});

test("quests: 3 points and no damage, for the words asked", () => {
  const [m] = hid(4, "mango"), all = [["blackberry", "blueberry"], ["banana", "yuzu"], ["banana"]].map((x) => x.map(at));
  const done = (id, who) => R.QUESTS[id].done(LIST, all[who], all.flat());
  assert.deepEqual(["short", "rare", "twin", "solo", "letter"].map((id) => [0, 1, 2].map((p) => done(id, p))), [[false, true, false], [false, true, false], [false, true, true], [true, false, false], [true, false, false]]);
  assert.ok(R.QUESTS.long.done([["strawberry milkshake", 0]], [0]));
  const [k] = m.kings;
  m.quests = [null, "rare", "rare", null];
  R.land(m, LIST, [shot(1, "yuzu"), shot(2, "apple"), shot(3, "yuzu")]);
  assert.deepEqual([m.score.slice(1), k.full - k.health], [[1 + 3, 1, 1], 3]);
  const t = R.newMatch({ players: 5, seed: 4, topics: LONG, first: 0 });
  R.startRound(t, C.lists);
  assert.deepEqual(t.quests.map(Boolean), [false, true, true, true, true]);
  assert.ok(t.quests.every((id) => !["solo", "letter"].includes(id)));   // one throw can't do those
});

test("who threw it: a word only one player threw, and pay for knowing or for getting away", () => {
  const [m, k] = hid(5, "mango");
  const events = R.land(m, LIST, [shot(1, "apple"), shot(2, "apple"), shot(3, "banana"), shot(4, "mango")]);
  for (let i = 0; i < 10; i++) assert.deepEqual(R.mask(m, k, events), { i: at("banana"), p: 3 });   // not the shared word, nor the king's own
  assert.equal(R.mask(m, k, events.filter((e) => e.p !== 3)), null);
  m.score = [0, 0, 0, 0, 0];
  R.accuse(m, k, { i: at("banana"), p: 3 }, { 0: 1, 1: 3, 2: 4, 3: 3, 4: null });
  assert.deepEqual(m.score, [0, 2, 0, 3, 0]);
  m.score = [0, 0, 0, 0, 0];
  R.accuse(m, k, { i: at("banana"), p: 3 }, { 0: 3, 1: 1 });
  assert.deepEqual(m.score, [4, 0, 0, 0, 0]);
});

test("perks: three to pick from, never the last one again, none before a strike, and one king at a time chooses the question", () => {
  const m = start(16);
  m.twists = {};
  for (let r = 1; r <= 40; r++) { m.round = r; assert.ok(m.kings.filter((k) => R.perks(m, k).includes("pick")).length <= 1); }
  m.round = 1;
  const [k] = m.kings;
  k.lastPerk = "double";
  for (let i = 0; i < 20; i++) assert.ok(!R.perks(m, k).includes("double"));
  const [a, b] = R.questions(m);
  R.perk(m, k, "pick", b);
  assert.deepEqual(m.topics.slice(1, 3), [b, a]);
  assert.throws(() => R.perk(m, k, "pick", "nope"));
  m.round = 2; m.twists = { 3: "strike" };
  k.reign = 1;
  assert.deepEqual([R.perks(m, k), R.curses(m, k)], [[], []]);
});

test("whispers are three uncommon answers the king may hide, the first one fitting a bounty", () => {
  for (const id of LONG) {
    const m = R.newMatch({ players: 4, seed: 2, topics: Array(8).fill(id) }), [k] = m.kings;
    k.curse = { id: "letter", letter: "e" };
    R.startRound(m, C.lists);
    const tips = R.whisper(m, k, C.lists[id]);
    assert.equal(new Set(tips).size, 3);
    assert.ok(tips.every((i) => C.lists[id][i][1] === 1 && !R.problem(m, k, C.lists[id], i)));
    assert.ok(R.bounty(m, C.lists[id], tips[0]) > 0);
  }
});

test("bots finish whole matches at every size, and the same seed plays the same match", () => {
  for (const n of [3, 4, 8, 9, 13, 16]) for (let seed = 1; seed <= 5; seed++) {
    const { m } = play(n, seed);
    assert.equal(m.round, R.N.rounds);
    assert.ok(m.kings.every((k) => k.health > 0 && k.health <= k.full));
    assert.ok(m.score.every((s) => Number.isInteger(s) && s >= 0));
  }
  assert.deepEqual(play(16, 7).m, play(16, 7).m);
}, 30_000);
