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
const start = (players, first = 0, seed = 1) => { const m = R.newMatch({ players, seed, topics, kings: [first, first + 1].slice(0, R.thrones(players)) }); R.startRound(m, LISTS); return m; };

test("one king up to 8 players, two from 9, and everyone else is one crowd", () => {
  for (let n = 3; n <= 16; n++) {
    const m = start(n);
    assert.equal(m.kings.length, n >= 9 ? 2 : 1);
    assert.equal(R.crowd(m).length, n - m.kings.length);
    assert.deepEqual(m.kings.map((k) => [k.full, k.health]), [[8 * R.crowd(m).length, 8 * R.crowd(m).length], [8 * R.crowd(m).length, 4 * R.crowd(m).length]].slice(0, m.kings.length));
  }
  assert.throws(() => R.newMatch({ players: 2, seed: 1, topics }));
  assert.throws(() => R.newMatch({ players: 17, seed: 1, topics }));
});

test("spin for the crown: the closest is king, two closest from 9 players, and 1 is next to 100", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const m = R.newMatch({ players: 9, seed, topics }), picks = [1, 13, 25, 37, 50, 62, 75, 87, 100], { at: n, order } = R.spin(m, picks);
    const far = (p) => Math.min(...[-100, 0, 100].map((x) => Math.abs(picks[p] + x - n)));
    assert.ok(n >= 1 && n <= 100);
    assert.deepEqual(m.kings.map((k) => k.p), order.slice(0, 2));
    assert.ok(far(order[0]) <= far(order[1]) && order.slice(2).every((p) => far(p) >= far(order[1])));
    if (n > 94) assert.ok([0, 7, 8].includes(order[1]));
  }
});

test("no number is a better pick: against players who pick at random, 1, 25, 50 and 100 win as often; the same number is a coin flip", () => {
  const share = (pick) => { let won = 0; for (let seed = 1; seed <= 4000; seed++) { const m = R.newMatch({ players: 4, seed, topics }); R.spin(m, [pick, ...[1, 2, 3].map(() => globalThis.OverthrownBots.wheel(m))]); won += m.kings[0].p === 0; } return won / 4000; };
  for (const pick of [1, 25, 50, 100]) assert.ok(Math.abs(share(pick) - 0.25) < 0.03, `${pick}`);   // four standard errors
  let first = 0;
  for (let seed = 1; seed <= 1000; seed++) { const m = R.newMatch({ players: 3, seed, topics }); R.spin(m, [40, 40, 40]); first += m.kings[0].p === 0; }
  assert.ok(Math.abs(first / 1000 - 1 / 3) < 0.06);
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
const shot = (p, names, ...calls) => ({ p, is: [].concat(names).map(at), calls });

test("who threw it needs 5 players", () => {
  for (let seed = 1; seed <= 40; seed++) assert.ok(!Object.values(R.newMatch({ players: 4, seed, topics }).twists).includes("masks"));
});

test("every second round has a twist, none twice, and the match ends on the last stand", () => {
  for (const [rounds, at_] of [[4, [2]], [6, [2, 4]], [8, [2, 4, 6]], [10, [2, 4, 6, 8]]]) for (let seed = 1; seed <= 30; seed++) {
    const { twists } = R.newMatch({ players: 5, seed, rounds, topics });
    assert.deepEqual(Object.keys(twists).map(Number), [...at_, rounds]);
    assert.equal(twists[rounds], "last");
    assert.equal(new Set(Object.values(twists)).size, at_.length + 1);
  }
});

test("the ramp: 1, 2, then 3 throws each; one more with extra ammo; a tall tale has at least 2", () => {
  const m = R.newMatch({ players: 4, seed: 5, topics, kings: [0] }), [k] = m.kings;
  m.twists = {};
  const seen = [], paid = [];
  for (let i = 0; i < 5; i++) { const had = m.score[0]; R.startRound(m, LISTS); m.bounties = []; seen.push(m.throws); R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m); paid.push(m.score[0] - had); }
  assert.deepEqual(seen, [1, 2, 3, 3, 3]);
  assert.deepEqual(paid, [1, 2, 3, 4, 4]);   // still being king pays more the longer it lasts
  k.curse = { id: "ammo" }; R.startRound(m, LISTS);
  assert.equal(m.throws, 4);
  const t = R.newMatch({ players: 4, seed: 5, topics, kings: [0] });
  t.twists = { 1: "tale" }; R.startRound(t, LISTS);
  assert.equal(t.throws, 2);
});

test("every question gets an easy bounty and a narrow one, whatever letter is forbidden", () => {
  for (const id of LONG) for (let seed = 1; seed <= 40; seed++) {
    const m = R.newMatch({ players: 4, seed, topics: Array(8).fill(id), kings: [0] }), list = C.lists[id], [k] = m.kings;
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

test("a word that fits no bounty does 1 damage and pays its player 1, however rare; the king is paid for standing and for the bounty", () => {
  const [m, k] = hid(4, "cherry");   // a double letter
  m.throws = 2;
  R.land(m, LIST, [shot(1, ["coconut", "yuzu"]), shot(2, "mango"), shot(3, [])]);
  assert.deepEqual(m.score, [1 + 3, 2, 1, 0]);
  assert.deepEqual([k.full, k.health], [3 * 8, 24 - 3]);
  assert.deepEqual(R.endRound(m), []);
  assert.deepEqual([k.reign, k.health], [1, 21]);   // health stays down between rounds
});

test("the king's answer does 6 and the king's bounty more, doubled if the king doubled it; the king loses the bounty, not the pay for standing", () => {
  for (const [perk, stake] of [[null, 4], ["double", 8]]) {
    const [m, k] = hid(4, "blueberry");   // both bounties
    k.perk = perk; m.throws = 2; k.health = k.full = 100;
    R.land(m, LIST, [shot(1, "blueberry"), shot(2, ["mango", "blueberry"]), shot(3, "mango")]);
    assert.deepEqual(m.score, [1 + 2, 6 + stake, 6 + stake + 1, 1]);
    assert.equal(k.health, 100 - 2 * (6 + stake) - 2);
  }
});

test("upgrades add to the words they name, for that player only, and to the king's answer too", () => {
  const add = (ups, name, crit = false) => { const [m] = hid(4, "mango"), plain = R.damage(m, 1, LIST, at(name), crit); m.upgrades[1] = ups; return R.damage(m, 1, LIST, at(name), crit) - plain; };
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
  R.land(m, LIST, [shot(1, "coconut"), shot(2, "coconut")]);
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
  R.land(m, LIST, [shot(1, "coconut"), shot(2, "mango")]);
  assert.deepEqual([m.score[1], m.score[2], k.full - k.health], [0, 5, 5]);
  k.health = 10; R.perk(m, k, "heal"); assert.equal(k.health, 16);
  k.health = 23; R.perk(m, k, "heal"); assert.equal(k.health, 24);
  k.lastPerk = null;
  for (let i = 0; i < 20; i++) assert.ok(!R.perks(m, k).includes("heal"));   // nothing to patch up
  const [c, q] = hid(4, "mango");
  q.perk = "copy";
  R.land(c, LIST, [shot(1, "coconut"), shot(2, "coconut"), shot(3, "yuzu")]);
  assert.deepEqual(c.score, [1 + 2, 1, 1, 1]);   // 2 for each word that was matched
  const [d, w] = hid(8, "mango"), six = ["banana", "cherry", "apple", "coconut", "cranberry", "blueberry"];
  w.perk = "copy"; d.throws = 6;
  R.land(d, LIST, [shot(1, six), shot(2, six)]);
  assert.equal(w.copyPts, 6);   // and never more than 6
  const [f, u] = hid(8, "mango");
  f.throws = 6;
  R.land(f, LIST, [shot(1, "apple"), shot(2, "apple"), shot(3, "apple")]);
  assert.equal(u.copyPts, 1);   // without the perk: 1 a matched word
  const [g, v] = hid(8, "mango");
  g.throws = 6;
  R.land(g, LIST, [shot(1, six), shot(2, six)]);
  assert.equal(v.copyPts, 2);   // and never more than 2
});

test("nobody throws more words than they have, or the same word twice, and a king doesn't throw with the crowd", () => {
  const [m] = hid(4, "mango");
  assert.throws(() => R.land(m, LIST, [shot(1, ["apple", "yuzu"])]));
  m.throws = 2;
  assert.throws(() => R.land(m, LIST, [shot(1, ["apple", "apple"])]));
  assert.throws(() => R.land(m, LIST, [shot(0, "apple")]));
});

test("whoever empties the health bar takes the throne, the king's answer landing last, and everyone still scores", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const [m, k] = hid(5, "mango", { seed });
    k.health = 5;
    const order = R.land(m, LIST, [shot(1, "mango"), shot(2, "coconut"), shot(3, "yuzu"), shot(4, "coconut")]).map((e) => e.p);
    assert.equal(order[3], 1);
    assert.deepEqual([k.health, k.down], [0, 1]);
    assert.deepEqual(R.endRound(m), [{ king: 0, seat: 0, heir: 1, blow: 1, pts: 2 }]);
    assert.deepEqual(m.score, [1, 6 + 2, 1, 1, 1]);
    assert.deepEqual([m.kings[0].p, m.kings[0].reign, m.kings[0].health], [1, 0, 4 * 8]);
  }
  const [m, k] = hid(5, "mango");   // without the king's answer: the word that gets there first
  k.health = 2;
  const order = R.land(m, LIST, [1, 2, 3, 4].map((p) => shot(p, "coconut"))).map((e) => e.p);
  assert.equal(k.down, order[1]);
});

test("the shield: that player's words cost the king nothing for one round, but still pay the player", () => {
  const m = start(4), [k] = m.kings;
  R.hide(m, k, LIST, at("yuzu")); R.land(m, LIST, []); R.endRound(m);
  assert.throws(() => R.perk(m, k, "shield", 0), /in the crowd/);
  m.twists = {};
  R.perk(m, k, "shield", 1);
  R.startRound(m, LISTS); m.quests = []; m.bounties = [];
  R.hide(m, k, LIST, at("mango"));
  const [e] = R.land(m, LIST, [shot(1, ["mango", "coconut"])]);
  assert.deepEqual([e.words.map((w) => w.kind), k.health, m.score[1]], [["shield", "shield"], k.full, 2]);
  R.endRound(m);
  assert.equal(k.shield, null);
});

test("the trap: every word that fits the trapped bounty bounces off and pays the king 1, 2 at most; the king's own answer gets through", () => {
  const [m, k] = hid(4, "mango");
  R.trap(m, k, 0);
  R.land(m, LIST, [shot(1, "banana"), shot(2, "apple"), shot(3, "mango")]);
  assert.deepEqual(m.score, [1 + 1, 0, 1 + 3, 1 + 5]);   // standing and the trap; banana fits the trapped bounty, apple the other
  assert.equal(k.health, k.full - 4 - 6);
  const [c, q] = hid(8, "banana");   // the answer fits the trapped bounty too
  R.trap(c, q, 0);
  R.land(c, LIST, [shot(1, "blueberry"), shot(2, "blackberry"), shot(3, "bilberry"), shot(4, "banana")]);
  assert.deepEqual([q.trapPts, q.found, c.score[4]], [2, true, 1 + 5 + 1]);
});

test("a trap nobody picked is drawn, one bounty as often as the other", () => {
  let first = 0;
  for (let seed = 1; seed <= 1000; seed++) { const [m, k] = hid(4, "mango", { seed }); R.trap(m, k); first += k.trap === 0; }
  assert.ok(Math.abs(first / 1000 - 0.5) < 0.06, `${first}`);
});

test("a bounty pays the crowd what it says, on top of the word", () => {
  const [m] = hid(4, "mango");
  R.land(m, LIST, [shot(1, "banana"), shot(2, "blueberry"), shot(3, "yuzu")]);   // b; b and a double letter; neither
  assert.deepEqual(m.score.slice(1), [2, 5, 1]);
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
  R.land(m, LIST, [shot(1, [], false), shot(2, [], true), shot(3, [])]);
  assert.deepEqual(m.score, [1 + 2, 2, 0, 0]);
});

test("gold rush: the bounties triple and the king has to fit one; the double perk adds it once more", () => {
  const m = R.newMatch({ players: 4, seed: 3, topics, kings: [0] }), [k] = m.kings;
  m.twists = { 1: "gold" }; k.perk = "double";
  R.startRound(m, LISTS);
  assert.deepEqual(m.bounties.map((b) => b.pay), [3, 9]);
  m.bounties[0] = { ...m.bounties[0], kind: "start", x: "b" }; m.bounties[1] = { ...m.bounties[1], kind: "double" };
  assert.throws(() => R.hide(m, k, LIST, at("mango")), /bounty/);
  R.hide(m, k, LIST);
  const got = m.bounties.reduce((n, b) => n + (R.fits(b, LIST, k.answer) ? b.once * 4 : 0), 0);
  R.land(m, LIST, []);
  assert.ok(got > 0);
  assert.equal(m.score[0], 1 + got);
});

test("last stand: damage and every point count double", () => {
  const m = R.newMatch({ players: 4, seed: 3, topics, kings: [0] }), [k] = m.kings;
  m.twists = { 1: "last" };
  R.startRound(m, LISTS);
  m.bounties = BOUNTIES; m.quests = [];
  R.hide(m, k, LIST, at("banana"));
  R.trap(m, k, 1);
  k.health = 15;
  R.land(m, LIST, [shot(1, "banana"), shot(2, "yuzu"), shot(3, "apple")]);
  assert.equal(k.health, 0);
  R.endRound(m);
  assert.deepEqual(m.score, [2 * 1, 2 * (6 + 1 + 2), 2, 0]);   // the trap; the answer, its bounty and the throne
  assert.equal(m.kings[0].p, 1);
});

test("king strikes back: the found pay the king 2 each, the hidden get 2 and their bounty, and the king loses no health", () => {
  const m = start(5), [k] = m.kings;
  m.bounties = BOUNTIES;
  assert.deepEqual([3, 4, 5, 8, 16].map((n) => R.hunts(start(n))), [3, 3, 4, 5, 5]);
  R.strike(m, LIST, [{ p: 1, i: at("apple") }, { p: 2, i: at("mango") }, { p: 3, i: at("banana") }, { p: 4, i: null }], [[at("apple"), at("yuzu")]]);
  assert.deepEqual(m.score, [2, 0, 2, 3, 0]);
  assert.equal(k.health, k.full);
  assert.throws(() => R.strike(m, LIST, [], [[0, 1, 2, 3, 4]]));
  assert.throws(() => R.strike(m, LIST, [], [[0, 0]]));
});

test("three quarters locked in starts the last seconds", () => {
  assert.deepEqual([3, 4, 8, 16].map((n) => [...Array(n + 1).keys()].find((x) => R.rushed(x, n))), [3, 3, 6, 12]);
});

// Two kings, 0 and 1, who hide `answers`; 9 players, so 7 throw. No bounty fits unless a test sets one.
const pair = (answers, health = [56, 28]) => {
  const m = start(9);
  m.quests = []; m.bounties = []; m.throws = 3;
  m.kings.forEach((k, j) => { R.hide(m, k, LIST, at(answers[j])); k.health = health[j]; });
  return m;
};

test("two kings: every word hits both and pays once; a king's answer hurts only that king more", () => {
  const m = pair(["mango", "yuzu"]);
  R.land(m, LIST, [shot(2, "apple"), shot(3, ["mango", "banana"])]);
  assert.deepEqual(m.kings.map((k) => k.health), [56 - 1 - 6 - 1, 28 - 3]);
  assert.deepEqual(m.score.slice(0, 4), [1, 1, 1, 7]);
  assert.deepEqual(m.kings.map((k) => k.found), [true, false]);
});

test("two kings: a trap covers only the king who set it, and never the other king's answer", () => {
  const m = pair(["mango", "yuzu"]);
  m.bounties = BOUNTIES.map((b) => ({ ...b }));
  R.trap(m, m.kings[0], 0); R.trap(m, m.kings[1], 1);
  R.land(m, LIST, [shot(2, "banana"), shot(3, "blueberry"), shot(4, "yuzu")]);   // the first trap; both; neither
  assert.deepEqual(m.kings.map((k) => k.health), [56 - 1, 28 - 2 - 6]);
  assert.deepEqual(m.score.slice(0, 5), [1 + 2, 1 + 1, 2, 0, 6]);
});

test("two kings: a shield covers only the king who raised it", () => {
  const m = pair(["mango", "yuzu"]);
  m.kings[0].shield = 2;
  R.land(m, LIST, [shot(2, ["mango", "banana"])]);
  assert.deepEqual([m.kings.map((k) => k.health), m.score[2]], [[56, 26], 2]);
});

test("nobody takes both crowns: the next to throw gets the other, or else whoever did the most damage", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const m = pair(["mango", "yuzu"], [1, 1]); m.r = seed;
    const order = R.land(m, LIST, [2, 3, 4].map((p) => shot(p, "apple"))).map((e) => e.p);
    assert.deepEqual(R.endRound(m).map((e) => [e.heir, e.blow, e.pts]), [[order[0], order[0], 2], [order[1], order[0], 2]]);
    assert.ok(m.kings.every((k) => k.reign === 0 && k.health === 56));
  }
  const m = pair(["mango", "yuzu"], [1, 1]);
  m.kings[1].dealt = { 5: 4 };
  R.land(m, LIST, [shot(2, "apple")]);
  assert.deepEqual(R.endRound(m).map((e) => e.heir), [2, 5]);
});

test("two kings strike together, and a tall tale is called once for each", () => {
  const m = start(9);
  m.bounties = [];
  R.strike(m, LIST, [{ p: 2, i: at("apple") }, { p: 3, i: at("mango") }, { p: 4, i: at("yuzu") }], [[at("apple"), at("mango")], [at("apple")]]);
  assert.deepEqual(m.score.slice(0, 5), [4, 2, 0, 0, 2]);
  const t = pair(["mango", "yuzu"]);
  t.kings[0].clue = { kind: "start", x: "m", real: true }; t.kings[1].clue = { kind: "start", x: "b", real: false };
  R.land(t, LIST, [shot(2, [], true, false), shot(3, [], true, true), shot(4, [], null, true)]);
  assert.deepEqual(t.score.slice(0, 5), [1, 1 + 4, 4, 2, 0]);
});

test("curses: a new king has none, the most voted card wins, it lasts one round, and none comes before a twist", () => {
  const m = start(4), [k] = m.kings;
  m.twists = { 3: "tale" };
  assert.deepEqual(R.curses(m), []);
  R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m);
  const deck = R.curses(m);
  assert.equal(new Set(deck.map((c) => c.id)).size, 3);
  assert.equal(R.vote(m, deck, [1, 1, 2], ["a"]), deck[1]);
  assert.equal(k.curse, deck[1]);
  R.startRound(m, LISTS); R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m);
  assert.equal(k.curse, null);
  assert.deepEqual(R.curses(m), []);   // a twist is next
  m.twists = {}; assert.equal(R.curses(m).length, 3);
  k.answer = at("breadfruit"); m.bounties = BOUNTIES;
  k.curse = { id: "mouth" }; assert.deepEqual(R.tells(m, k, LIST), { size: 10 });
  k.curse = { id: "lips" }; assert.deepEqual(R.tells(m, k, LIST), { greedy: [true, false] });
  k.curse = { id: "hurry" }; assert.equal(R.writeSecs(k), R.N.writeSecs / 2);
  const two = start(9);
  two.twists = {}; two.kings[1].reign = 1;
  const won = R.vote(two, R.curses(two), [], []);
  assert.deepEqual(two.kings.map((q) => q.curse), [null, won]);
});

test("a strict question: a short list comes next, once, and the question it pushed back comes after it", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const m = R.newMatch({ players: 16, seed, topics: LONG, kings: [0, 1] }), [next, after] = m.topics.slice(0, 2), deck = [{ id: "strict" }];
    R.perk(m, m.kings[0], "pick", after);   // perks first, as in a break
    R.vote(m, deck, [], C.strict);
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
  R.land(m, LIST, [shot(1, "yuzu"), shot(2, "coconut"), shot(3, "yuzu")]);
  assert.deepEqual([m.score.slice(1), k.full - k.health], [[1 + 3, 1, 1], 3]);
  const t = R.newMatch({ players: 5, seed: 4, topics: LONG, kings: [0] });
  R.startRound(t, C.lists);
  assert.ok(t.quests.every((id) => id === null));   // none in the first two rounds
  t.twists = {}; t.round = 2; R.startRound(t, C.lists);
  assert.deepEqual(t.quests.map(Boolean), [false, true, true, true, true]);
  assert.ok(t.quests.every((id) => !["solo", "letter"].includes(id)));   // one throw can't do those
});

test("who threw it: a word only one player threw, at most six suspects, and pay for knowing or for getting away", () => {
  const [m] = hid(5, "mango");
  const events = R.land(m, LIST, [shot(1, "apple"), shot(2, "apple"), shot(3, "banana"), shot(4, "mango")]);
  for (let i = 0; i < 10; i++) assert.deepEqual(R.mask(m, events), { i: at("banana"), p: 3, suspects: [1, 2, 3, 4] });   // not the shared word, nor the king's own
  assert.equal(R.mask(m, events.filter((e) => e.p !== 3)), null);
  const shown = R.mask(m, events), pay = (guesses) => { m.score = [0, 0, 0, 0, 0]; R.accuse(m, shown, guesses); return m.score; };
  assert.deepEqual(pay({ 0: 1, 1: 3, 2: 4, 3: 3, 4: null }), [0, 2, 0, 3, 0]);
  assert.deepEqual(pay({ 0: 3, 1: 1 }), [4, 0, 0, 0, 0]);
  const two = pair(["mango", "yuzu"]), big = R.mask(two, R.land(two, LIST, [shot(4, "apple")]));
  assert.ok(big.suspects.length === 6 && big.suspects.includes(4) && !big.suspects.some((p) => R.isKing(two, p)));
  two.score.fill(0);
  R.accuse(two, big, { 0: 4, 1: 5 });
  assert.deepEqual([two.score[0], two.score[1], two.score[4]], [4, 0, 0]);   // one king knew, so the thrower didn't get away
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
  assert.deepEqual([R.perks(m, k), R.curses(m)], [[], []]);
});

test("whispers are three uncommon answers the king may hide, the first one fitting a bounty", () => {
  for (const id of LONG) {
    const m = R.newMatch({ players: 4, seed: 2, topics: Array(8).fill(id), kings: [0] }), [k] = m.kings;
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
