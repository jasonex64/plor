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

const stand = (m, score) => { m.score = score; m.from = score.slice(); };   // these scores, as if the round started with them

test("one king up to 8 players, two from 9, and everyone else is one crowd", () => {
  for (let n = 3; n <= 16; n++) {
    const m = start(n);
    assert.equal(m.kings.length, n >= 9 ? 2 : 1);
    assert.equal(R.crowd(m).length, n - m.kings.length);
    assert.deepEqual(m.kings.map((k) => [k.full, k.health]), [[12 * R.crowd(m).length, 12 * R.crowd(m).length], [12 * R.crowd(m).length, 6 * R.crowd(m).length]].slice(0, m.kings.length));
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

test("the ramp: 1, 2, then 3 throws each; one more with extra ammo; a tall tale has no more", () => {
  const m = R.newMatch({ players: 4, seed: 5, topics, kings: [0] }), [k] = m.kings;
  m.twists = {};
  const seen = [], paid = [];
  for (let i = 0; i < 5; i++) { const had = m.score[0]; R.startRound(m, LISTS); m.bounties = []; seen.push(m.throws); R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m); paid.push(m.score[0] - had); }
  assert.deepEqual(seen, [1, 2, 3, 3, 3]);
  assert.deepEqual(paid, [4, 5, 6, 7, 7]);   // still being king pays more the longer it lasts
  k.curses = [{ id: "ammo" }]; R.startRound(m, LISTS);
  assert.equal(m.throws, 4);
  const t = R.newMatch({ players: 4, seed: 5, topics, kings: [0] });
  t.twists = { 1: "tale" }; R.startRound(t, LISTS);
  assert.equal(t.throws, 1);
});

test("every question gets an easy bounty and a narrow one, whatever letter is forbidden", () => {
  for (const id of LONG) for (let seed = 1; seed <= 40; seed++) {
    const m = R.newMatch({ players: 4, seed, topics: Array(8).fill(id), kings: [0] }), list = C.lists[id], [k] = m.kings;
    m.twists = {};
    k.curses = [{ id: "letter", letters: ["aiorstln"[seed % 8]] }];
    R.startRound(m, C.lists);
    const fit = m.bounties.map((b) => list.filter((x, i) => x[1] === (b.kind === "rare" ? 1 : 0) && !R.problem(m, k, list, i) && R.fits(b, list, i)).length);
    assert.notEqual(m.bounties[0].kind, m.bounties[1].kind);
    assert.ok(fit[0] >= 5 && fit[1] >= 3 && fit[1] <= 14, `${id} ${JSON.stringify(k.curses)} ${JSON.stringify(m.bounties)} ${fit}`);
  }
});

test("a king who names nothing gets a common answer that fits the rules", () => {
  for (let seed = 1; seed <= 100; seed++) {
    const m = start(4, 0, seed), [k] = m.kings;
    k.banned = ["a"];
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
  assert.deepEqual(m.score, [4 + 3, 2, 1, 0]);
  assert.deepEqual([k.full, k.health], [3 * 12, 36 - 3]);
  assert.deepEqual(R.endRound(m), []);
  assert.deepEqual([k.reign, k.health], [1, 33]);   // health stays down between rounds
});

test("the king's answer does 7 before any hint, and the king's bounty more, doubled if the king doubled it; the king loses the bounty, not the pay for standing", () => {
  for (const [perk, stake] of [[null, 4], ["double", 8]]) {
    const [m, k] = hid(4, "blueberry");   // both bounties
    k.perk = perk; m.throws = 2; k.health = k.full = 100;
    R.land(m, LIST, [shot(1, "blueberry"), shot(2, ["mango", "blueberry"]), shot(3, "mango")]);
    assert.deepEqual(m.score, [4 + 2, 7 + stake, 7 + stake + 1, 1]);
    assert.equal(k.health, 100 - 2 * (7 + stake) - 2);
  }
});

test("upgrades add to the words they name, for that player only, and to the king's answer too", () => {
  const add = (ups, name, crit = 0) => { const [m] = hid(4, "mango"), plain = R.damage(m, 1, LIST, at(name), crit); m.upgrades[1] = ups; return R.damage(m, 1, LIST, at(name), crit) - plain; };
  assert.equal(add([{ id: "common" }], "apple"), 1); assert.equal(add([{ id: "common" }], "yuzu"), 0);
  assert.equal(add([{ id: "deep" }], "yuzu"), 2); assert.equal(add([{ id: "deep" }], "apple"), 0);
  assert.equal(add([{ id: "piece", x: "an" }], "banana"), 3); assert.equal(add([{ id: "piece", x: "an" }], "apple"), 0);
  assert.equal(add([{ id: "long" }], "blackberry"), 1); assert.equal(add([{ id: "long" }], "banana"), 0);
  assert.equal(add([{ id: "words" }], "banana"), 0);
  assert.equal(add([{ id: "greedy" }], "banana"), 1); assert.equal(add([{ id: "greedy" }], "mango"), 0);
  assert.equal(add([{ id: "sharp" }], "mango", 6), 5); assert.equal(add([{ id: "sharp" }], "mango"), 0);
  assert.equal(add([{ id: "common" }, { id: "piece", x: "an" }], "banana"), 3);   // only the best one counts, whichever came first
  assert.equal(add([{ id: "piece", x: "an" }, { id: "common" }], "banana"), 3);
  assert.equal(add([{ id: "sharp" }, { id: "piece", x: "an" }], "mango", 6), 5);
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

test("the king's defence: armor takes 1 off each word, and patching up gives a quarter back", () => {
  const [m, k] = hid(4, "mango");
  k.perk = "armor";
  R.land(m, LIST, [shot(1, "coconut"), shot(2, "mango")]);
  assert.deepEqual([m.score[1], m.score[2], k.full - k.health], [0, 6, 6]);
  k.health = 10; R.perk(m, k, "heal"); assert.equal(k.health, 19);
  k.health = 35; R.perk(m, k, "heal"); assert.equal(k.health, 36);
  k.lastPerk = null;
  for (let i = 0; i < 20; i++) assert.ok(!R.perks(m, k).includes("heal"));   // nothing to patch up
});

test("words the crowd doubles up on pay the king 1 each, 2 at most", () => {
  const six = ["banana", "cherry", "apple", "coconut", "cranberry", "blueberry"];
  for (const [throws, pay] of [[[shot(1, "apple"), shot(2, "apple"), shot(3, "apple")], 1], [[shot(1, six), shot(2, six)], 2], [[shot(1, "apple"), shot(2, "mango")], 0]]) {
    const [m, k] = hid(8, "yuzu");
    m.throws = 6;
    R.land(m, LIST, throws);
    assert.equal(k.copyPts, pay);
  }
});

test("nobody throws a word: betting that no word will match doesn't pay, and nothing else about the throws does", () => {
  const m = start(4), k = m.kings[0];
  R.perk(m, k, "bet", false);
  R.hide(m, k, LIST, at("apple"));
  R.land(m, LIST, R.crowd(m).map((p) => ({ p, is: [], calls: [] })));
  assert.deepEqual([k.betPts, k.copyPts, k.trapPts], [0, 0, 0]);
});

test("the bet perk: 4 for calling right whether enough of the crowd throws the same word", () => {
  assert.deepEqual([3, 6, 7, 9, 12, 13, 16].map((n) => R.alike(start(n))), [2, 2, 3, 3, 3, 4, 4]);   // the crowd is the players without the kings
  for (const [bet, same, pay] of [[true, 3, 4], [true, 2, 0], [false, 3, 0], [false, 2, 4]]) {
    const [m, k] = hid(8, "yuzu");
    R.perk(m, k, "bet", bet);
    R.land(m, LIST, [1, 2, 3].map((p) => shot(p, p <= same ? "apple" : "mango")));
    assert.equal(k.betPts, pay);
    assert.equal(m.score[0], 4 + 1 + pay);   // standing and one doubled word
    R.endRound(m);
    assert.equal(k.bet, null);
  }
});

test("nobody throws more words than they have, or the same word twice, and a king doesn't throw with the crowd", () => {
  const [m] = hid(4, "mango");
  assert.throws(() => R.land(m, LIST, [shot(1, ["apple", "yuzu"])]));
  m.throws = 2;
  assert.throws(() => R.land(m, LIST, [shot(1, ["apple", "apple"])]));
  assert.throws(() => R.land(m, LIST, [shot(0, "apple")]));
});

test("a fallen king's crown goes to whoever guessed them, the king's answer landing last, and everyone still scores", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const [m, k] = hid(5, "mango", { seed });
    k.health = 5;
    const order = R.volleys(R.land(m, LIST, [shot(1, "mango"), shot(2, "coconut"), shot(3, "yuzu"), shot(4, "coconut")])).map((v) => v.by.map((b) => b.p).sort());
    assert.deepEqual(order, [[3], [2, 4], [1]]);
    assert.deepEqual([k.health, k.guessers], [0, [1]]);
    assert.deepEqual(R.endRound(m), [{ king: 0, seat: 0, heir: 1, guessed: true, pts: 2, slayer: 0 }]);
    assert.deepEqual(m.score, [1, 7 + 2, 1, 1, 1]);
    assert.deepEqual([m.kings[0].p, m.kings[0].reign, m.kings[0].health], [1, 0, 4 * 12]);
  }
  const [m, k] = hid(5, "mango");   // the king's answer takes the crown even when it isn't what empties the bar
  k.health = 1; stand(m, [0, 9, 9, 9, 4]);
  R.land(m, LIST, [shot(1, "mango"), shot(2, "mango"), shot(3, "coconut"), shot(4, "coconut")]);
  assert.ok([1, 2].includes(R.endRound(m)[0].heir));   // two guessed it from the same score: drawn
});

test("a better throw never costs anyone the crown: of those who guessed, it goes to whoever had the fewest points when the round started", () => {
  const [m, k] = hid(5, "mango");
  m.throws = 3; k.health = 1; stand(m, [0, 8, 9, 20, 20]);
  R.land(m, LIST, [shot(1, ["mango", "cherry", "blackberry"]), shot(2, "mango")]);   // the first is ahead after the throws
  assert.ok(m.score[1] > m.score[2]);
  assert.equal(R.endRound(m)[0].heir, 1);
});

test("the words fly one at a time, the same word from several players as one volley, and the king's health drops in that order", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const [m, k] = hid(5, "mango", { seed });
    m.throws = 2; m.bounties = [];
    const events = R.land(m, LIST, [shot(1, ["mango", "coconut"]), shot(2, ["coconut", "yuzu"]), shot(3, ["mango", "yuzu"]), shot(4, ["coconut", "apple"])]), all = R.volleys(events);
    assert.deepEqual(all.map((v) => [LIST[v.i][0], v.by.length, v.crit]), [["apple", 1, false], ["yuzu", 2, false], ["coconut", 3, false], ["mango", 2, true]]);
    assert.equal(all.reduce((n, v) => n + v.pts, 0), events.reduce((n, e) => n + e.pts, 0));
    let left = k.full;
    for (const v of all) for (const b of v.by) { left = Math.max(0, left - b.w.hits[0].pts); assert.equal(b.w.hits[0].left, left); }
    assert.equal(k.health, left);
  }
  assert.deepEqual(R.volleys([]), []);
});

test("nobody guessed the king: the crown goes to whoever has the fewest points when the round started, for no extra points; a tie is drawn", () => {
  const won = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const [m, k] = hid(5, "mango", { seed });
    k.health = 2; stand(m, [0, 30, 6, 5, 5]);
    R.land(m, LIST, [shot(1, "coconut"), shot(2, "coconut"), shot(3, ["yuzu"]), shot(4, "yuzu")]);
    m.score[4] += 9;   // what the round paid doesn't matter
    const [e] = R.endRound(m);
    assert.deepEqual([e.guessed, e.pts, e.slayer], [false, 0, 0]);
    won.add(e.heir);
    assert.deepEqual(m.score.slice(3), [6, 15]);
  }
  assert.deepEqual([...won].sort(), [3, 4]);
});

test("giant slayer: a player at the bottom when the round starts gets 10 more for taking the crown with a guess", () => {
  const low = (score) => { const m = start(score.length); m.score = score; m.twists = {}; R.startRound(m, LISTS); return m.low.sort(); };
  assert.deepEqual(low([0, 9, 5, 7]), [2]);                       // one of 4, never a king
  assert.deepEqual(low([50, 9, 8, 7, 6, 5, 4, 3]), [6, 7]);      // two of 8
  assert.deepEqual(low([50, 9, 8, 3, 3]), [3, 4]);               // ties count
  assert.deepEqual(low([0, 0, 0, 0]), []);                       // nobody is behind yet
  for (const [who, extra] of [[1, 10], [2, 0]]) {
    const [m, k] = hid(4, "mango");
    m.low = [1]; k.health = 1;
    R.land(m, LIST, [shot(who, "mango")]);
    assert.deepEqual(R.endRound(m).map((e) => [e.heir, e.pts, e.slayer]), [[who, 2, extra]]);
    assert.equal(m.score[who], 7 + 2 + extra);
  }
  const [m, k] = hid(4, "mango", { twist: "last" });
  m.low = [1]; k.health = 1;
  R.land(m, LIST, [shot(1, "mango")]);
  assert.deepEqual(R.endRound(m).map((e) => [e.pts, e.slayer]), [[4, 10]]);   // the crown pays double in the last round, the bonus doesn't
});

test("bounty auction: the bounty with the most votes pays double, a tie is drawn, and the king's pay follows it", () => {
  const [m] = hid(4, "banana");
  assert.equal(R.auction(m, [0, 0, 1, null]), 0);
  assert.deepEqual(m.bounties.map((b) => b.pay), [2, 3]);
  R.land(m, LIST, [shot(1, "breadfruit"), shot(2, "mango")]);
  assert.deepEqual(m.score, [4 + 2, 1 + 2, 1, 0]);
  const drawn = new Set();
  for (let seed = 1; seed <= 40; seed++) drawn.add(R.auction(hid(4, "banana", { seed })[0], [0, 1]));
  assert.equal(drawn.size, 2);
});

test("double or nothing: the king's whole round pays twice if nobody guesses it and nothing if anyone does, once a reign", () => {
  for (const [word, score, extra, lost] of [["yuzu", 2 * (4 + 1 + 1), 6, 0], ["banana", 0, 0, 4 + 1]]) {
    const [m, k] = hid(4, "banana");
    R.trap(m, k, 0); R.dare(m, k);
    R.land(m, LIST, [shot(1, word), shot(2, "blueberry")]);   // standing, the bounty, and one word in the trap
    assert.deepEqual([m.score[0], k.darePts, k.lostPts], [score, extra, lost]);
    R.endRound(m);
    m.twists = {}; R.startRound(m, LISTS);
    assert.equal(k.dare, false);
    assert.throws(() => R.dare(m, k), /once a reign/);
  }
});

test("hints: the blanks, then a letter at a time that the king picks; none about a new king and one more each round they last, none on a short list or in a tall tale", () => {
  const m = start(4), [k] = m.kings, count = (reign, more = {}) => { Object.assign(m, { strict: false, twist: null }, more); k.reign = reign; return R.hints(m, k); };
  assert.deepEqual([0, 1, 2, 5].map((n) => count(n)), [0, 1, 2, 3]);
  assert.deepEqual([count(5, { strict: true }), count(5, { twist: "tale" })], [0, 0]);
  count(3);
  const list = [["sour cream", 0], ["sort crews", 0], ["soup", 0], ["hot dogs", 0]];
  k.answer = 0;
  assert.equal(R.seen(k, list), null);
  R.hint(m, k, list, 0);   // the first is only the blanks, whatever is picked
  assert.equal(R.seen(k, list), "____ _____");
  R.hint(m, k, list, 5);
  R.hint(m, k, list, 4);   // a space is no letter: one is drawn
  assert.equal(R.seen(k, list, 2), "____ c____");
  assert.equal(k.letters.length, 2);
  assert.notEqual(k.letters[0], k.letters[1]);
  assert.equal(R.hint(m, k, list), false);   // that was the last one
  assert.deepEqual(["sour cream", "sort crews", "soup", "hot dogs"].map((x) => R.matches("____ c____", x)), [true, true, false, false]);
  const tiny = start(4), [q] = tiny.kings;
  q.reign = 3; q.answer = 0;
  for (let i = 0; i < 3; i++) R.hint(tiny, q, [["ox", 0]]);
  assert.deepEqual([q.letters.length, q.hinted, R.hints(tiny, q), R.hints(tiny, q, [["ox", 0]])], [1, 2, 3, 2]);   // the last letter is never given away, and a hint with nothing to tell isn't one
  R.land(tiny, [["ox", 0]], [shot(1, "mango")].map((x) => ({ ...x, is: [0], at: [3] })));
  assert.equal(tiny.score[1], 1 + 4 + R.stake(tiny, q, [["ox", 0]]));   // so a guess pays for two hints, not three
});

test("a guess pays 6 more before the first hint and 1 less after each, by the hints out when it was thrown", () => {
  const paid = [0, 1, 2, 3, undefined].map((n) => {
    const [m, k] = hid(4, "mango");
    k.reign = 3;
    while (R.hint(m, k, LIST));
    R.land(m, LIST, [{ ...shot(1, "mango"), at: [n] }, { ...shot(2, "coconut"), at: [n] }]);
    assert.equal(m.score[2], 1);   // any other word pays the same all round
    return m.score[1];
  });
  assert.deepEqual(paid, [7, 6, 5, 4, 4]);
  const two = pair(["mango", "coconut"]), [fresh, old] = two.kings;   // one hint out, but none about the new king
  old.reign = 1;
  assert.deepEqual([R.hint(two, fresh, LIST), R.hint(two, old, LIST)], [false, true]);
  const [p, q] = R.crowd(two);
  R.land(two, LIST, [{ ...shot(p, "mango"), at: [1] }, { ...shot(q, "coconut"), at: [1] }]);
  assert.deepEqual([two.score[p], two.score[q]], [7, 6]);
});

test("a bot's words fit the hints out when it throws them, never the ones to come", () => {
  let early = 0, late = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const [m, k] = hid(4, "clementine", { seed }), B = globalThis.OverthrownBots, all = LIST.map((_, i) => i);
    k.reign = 3; B.hints(m, LIST);
    early += B.guess(m, 1, LIST, all, [0]).is[0] === k.answer; late += B.guess(m, 1, LIST, all, [3]).is[0] === k.answer;
  }
  assert.ok(early < 60 && late > 160, `${early} ${late}`);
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
  assert.deepEqual([e.words.map((w) => w.kind), k.health, m.score[1]], [["crit", "shield"], k.full, 7 + 1]);   // a right guess counts and pays
  assert.deepEqual([k.found, k.guessers, e.words[0].hits[0].kind, e.words[0].hits[0].guess], [true, [1], "shield", true]);
  R.endRound(m);
  assert.equal(k.shield, null);
});

test("the trap: every word that fits the trapped bounty pays the king 1, 3 at most, and still does its damage; the king's own answer doesn't count", () => {
  const [m, k] = hid(4, "mango");
  R.trap(m, k, 0);
  R.land(m, LIST, [shot(1, "banana"), shot(2, "apple"), shot(3, "mango")]);
  assert.deepEqual(m.score, [4 + 1, 1 + 1, 1 + 3, 7]);   // standing and the trap; banana fits the trapped bounty, apple the other
  assert.equal(k.health, k.full - 2 - 4 - 7);
  const [c, q] = hid(8, "banana");   // the answer fits the trapped bounty too
  R.trap(c, q, 0);
  R.land(c, LIST, [shot(1, "blueberry"), shot(2, "blackberry"), shot(3, "bilberry"), shot(4, "banana"), shot(5, "breadfruit")]);
  assert.deepEqual([q.trapPts, q.found, c.score[4]], [3, true, 7 + 1]);
});

test("the trap perks: steel bounces the words it catches, leech heals 2 for each, and both still pay", () => {
  for (const [perk, scored, lost] of [["steel", 0, 1], ["leech", 2, 2 + 1 - 2]]) {
    const [m, k] = hid(4, "mango");
    k.perk = perk;
    R.trap(m, k, 0);
    R.land(m, LIST, [shot(1, "banana"), shot(2, "yuzu")]);
    assert.deepEqual([m.score[0], m.score[1], k.trapPts], [4 + 1, scored, 1]);
    assert.equal(k.full - k.health, lost, perk);
  }
  for (const [health, words, left] of [[3, ["banana", "cherry"], 0], [5, ["banana", "blackberry"], 5 - 7 + 4]]) for (let seed = 1; seed <= 12; seed++) {   // healing waits for every word, so their order never decides who falls
    const [m, k] = hid(4, "mango", { seed });
    k.perk = "leech"; k.health = health;
    R.trap(m, k, 0);
    const events = R.land(m, LIST, words.map((w, i) => shot(i + 1, w))), hits = events.flatMap((e) => e.words.map((w) => w.hits[0]));
    assert.equal(k.health, left);
    assert.equal(hits.filter((h) => h.last).length, Number(!left));
  }
});

test("underdogs: 1 more damage a word for every 10 points behind the leader, 5 at most, never for a king", () => {
  const m = start(6);
  m.score = [80, 79, 71, 70, 40, 0]; m.twists = {};
  R.startRound(m, LISTS);
  assert.deepEqual(m.under, [0, 0, 0, 1, 4, 5]);
  m.bounties = []; m.quests = [];
  R.hide(m, m.kings[0], LIST, at("mango"));
  R.land(m, LIST, [shot(1, "yuzu"), shot(5, "yuzu")]);
  assert.deepEqual([m.score[1], m.score[5]], [80, 6]);
});

test("short of words when time is up: common ones are drawn, none twice", () => {
  const [m] = hid(4, "mango");
  for (let i = 0; i < 20; i++) {
    const is = [at("yuzu")];
    R.fill(m, LIST, is, 3);
    assert.equal(new Set(is).size, 3);
    assert.ok(is[0] === at("yuzu") && is.slice(1).every((x) => LIST[x][1] === 0));
  }
});

test("bounties on odd or even length and on rarity", () => {
  assert.deepEqual(["mango", "banana"].map((x) => [0, 1].map((n) => R.fits({ kind: "parity", x: n }, LIST, at(x)))), [[false, true], [true, false]]);
  assert.deepEqual(["mango", "currant", "yuzu"].map((x) => R.fits({ kind: "rare" }, LIST, at(x))), [false, true, true]);
  const kinds = new Set();
  for (const id of LONG) for (let seed = 1; seed <= 10; seed++) { const m = R.newMatch({ players: 4, seed, topics: Array(8).fill(id), kings: [0] }); R.startRound(m, C.lists); for (const b of m.bounties) kinds.add(b.kind); }
  assert.deepEqual([...kinds].sort(), ["double", "long", "parity", "rare", "short", "start", "words"]);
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
  assert.deepEqual(m.score, [4 + 2, 2, 0, 0]);
  const [big, q] = hid(8, "mango", { twist: "tale" });
  q.clue = { kind: "start", x: "b", real: false };
  R.land(big, LIST, [1, 2, 3, 4, 5, 6].map((p) => shot(p, [], true)));
  assert.equal(q.foolPts, 8);   // and never more
});

test("gold rush: the bounties triple and the king has to fit one; the double perk adds it once more", () => {
  const m = R.newMatch({ players: 4, seed: 3, topics, kings: [0] }), [k] = m.kings;
  m.twists = { 1: "gold" }; k.perk = "double";
  R.startRound(m, LISTS);
  assert.deepEqual(m.bounties.map((b) => b.pay), [3, 6]);
  m.bounties[0] = { ...m.bounties[0], kind: "start", x: "b" }; m.bounties[1] = { ...m.bounties[1], kind: "double" };
  assert.throws(() => R.hide(m, k, LIST, at("mango")), /bounty/);
  R.hide(m, k, LIST);
  const got = m.bounties.reduce((n, b) => n + (R.fits(b, LIST, k.answer) ? b.once * 4 : 0), 0);
  R.land(m, LIST, []);
  assert.ok(got > 0);
  assert.equal(m.score[0], 4 + got);
});

test("last stand: damage and every point count double", () => {
  const m = R.newMatch({ players: 4, seed: 3, topics, kings: [0] }), [k] = m.kings;
  m.twists = { 1: "last" };
  R.startRound(m, LISTS);
  m.bounties = BOUNTIES; m.quests = [];
  R.hide(m, k, LIST, at("banana"));
  R.trap(m, k, 1);
  k.health = 19;
  R.land(m, LIST, [shot(1, "banana"), shot(2, "yuzu"), shot(3, "apple")]);
  assert.equal(k.health, 0);
  R.endRound(m);
  assert.deepEqual(m.score, [2 * 1, 2 * (7 + 1 + 2), 2, 2 * (1 + 3)]);   // the trap; the answer, its bounty and the throne; a plain word; one on a bounty
  assert.equal(m.kings[0].p, 1);
});

test("whoever wears a crown when the match ends gets 10, not doubled", () => {
  const m = pair(["mango", "yuzu"], [100, 1]);
  m.round = m.rounds;
  R.land(m, LIST, [shot(2, "yuzu")]);
  const had = m.score.slice();
  R.endRound(m);
  assert.deepEqual([0, 1, 2].map((p) => m.score[p] - had[p]), [10, 0, 2 + 10]);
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
  assert.deepEqual(m.kings.map((k) => k.health), [56 - 1 - 7 - 1, 28 - 3]);
  assert.deepEqual(m.score.slice(0, 4), [4, 4, 1, 8]);
  assert.deepEqual(m.kings.map((k) => k.found), [true, false]);
});

test("two kings: a trap pays only the king who set it", () => {
  const m = pair(["mango", "yuzu"]);
  m.bounties = BOUNTIES.map((b) => ({ ...b }));
  R.trap(m, m.kings[0], 0); R.trap(m, m.kings[1], 1);
  R.land(m, LIST, [shot(2, "banana"), shot(3, "blueberry"), shot(4, "yuzu")]);   // the first trap; both; neither
  assert.deepEqual(m.kings.map((k) => k.health), [56 - 2 - 5 - 1, 28 - 2 - 5 - 7]);
  assert.deepEqual(m.score.slice(0, 5), [4 + 2, 4 + 1, 2, 5, 7]);
});

test("two kings: a shield covers only the king who raised it", () => {
  const m = pair(["mango", "yuzu"]);
  m.kings[0].shield = 2;
  R.land(m, LIST, [shot(2, ["mango", "banana"])]);
  assert.deepEqual([m.kings.map((k) => k.health), m.score[2]], [[56, 26], 7 + 1]);   // the guess behind the shield pays in full
});

test("two kings: a new one beside an older one takes only each player's first word and any right guess; two new ones take every word", () => {
  const m = pair(["mango", "yuzu"]), [old, young] = m.kings;
  m.bounties = BOUNTIES.map((b) => ({ ...b }));
  old.reign = 2; R.trap(m, young, 1);
  const [e] = R.land(m, LIST, [shot(2, ["banana", "apple", "yuzu"])]);
  assert.deepEqual(e.words.map((w) => w.hits.map((h) => h.kind)), [["word", "word"], ["word", "past"], ["word", "crit"]]);
  assert.deepEqual([old.health, young.health], [56 - 2 - 4 - 1, 28 - 2 - 7]);
  assert.deepEqual([m.score[2], young.trapPts], [2 + 4 + 7, 0]);   // a word that never reached the new king still pays its player, and springs no trap of theirs
  const both = pair(["mango", "yuzu"]);
  R.land(both, LIST, [shot(2, ["apple", "cherry"])]);
  assert.deepEqual(both.kings.map((k) => k.health), [54, 26]);
});

test("with 3 players a king gets more for each round", () => {
  assert.deepEqual([3, 4, 5, 8].map((n) => R.stays(start(n), 0)), [6, 4, 4, 4]);
});

test("nobody takes both crowns: the other goes to someone else who guessed that king, or else to whoever has the fewest points", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const m = pair(["mango", "yuzu"], [1, 1]); m.r = seed;
    stand(m, [0, 0, 1, 9, 9, 9, 9, 9, 2]);
    R.land(m, LIST, [shot(2, ["mango", "yuzu"]), shot(3, seed % 2 ? "yuzu" : "apple")]);
    assert.deepEqual(R.endRound(m).map((e) => [e.heir, e.guessed]), seed % 2 ? [[2, true], [3, true]] : [[2, true], [8, false]]);
    assert.ok(m.kings.every((k) => k.reign === 0 && k.health === 7 * 12));
  }
});

test("two kings strike together, and a tall tale is called once for each", () => {
  const m = start(9);
  m.bounties = [];
  R.strike(m, LIST, [{ p: 2, i: at("apple") }, { p: 3, i: at("mango") }, { p: 4, i: at("yuzu") }], [[at("apple"), at("mango")], [at("apple")]]);
  assert.deepEqual(m.score.slice(0, 5), [4, 2, 0, 0, 2]);
  const t = pair(["mango", "yuzu"]);
  t.kings[0].clue = { kind: "start", x: "m", real: true }; t.kings[1].clue = { kind: "start", x: "b", real: false };
  R.land(t, LIST, [shot(2, [], true, false), shot(3, [], true, true), shot(4, [], null, true)]);
  assert.deepEqual(t.score.slice(0, 5), [4, 4 + 4, 4, 2, 0]);
});

test("curses: a new king has none, the most voted card wins, it stays and more pile on, and none comes before a twist", () => {
  const m = start(4), [k] = m.kings, hold = () => { R.hide(m, k, LIST); R.land(m, LIST, []); R.endRound(m); };
  m.twists = { 3: "tale" };
  assert.deepEqual(R.curses(m), []);
  hold();
  const deck = R.curses(m);
  assert.equal(new Set(deck.map((c) => c.id)).size, 3);
  const mouth = [{ id: "ammo" }, { id: "mouth" }, { id: "hurry" }];
  assert.equal(R.vote(m, mouth, [1, 1, 2], ["a"]), mouth[1]);
  R.startRound(m, LISTS); hold();
  assert.deepEqual(k.curses, [{ id: "mouth" }]);
  assert.deepEqual(R.curses(m), []);   // a twist is next
  m.twists = {};
  for (let i = 0; i < 20; i++) { const d = R.curses(m); assert.ok(d.length === 3 && !d.some((c) => c.id === "mouth")); }   // nothing the king already has
  R.vote(m, mouth, [2], ["a"]);
  assert.deepEqual(k.curses.map((c) => c.id), ["mouth", "hurry"]);
  assert.deepEqual([R.hideSecs(m, k), R.writeSecs(m)], [R.N.hideSecs / 2, R.N.writeSecs]);
  k.answer = at("breadfruit"); m.bounties = BOUNTIES;
  assert.deepEqual([R.tells(m, k, LIST), R.hints(m, k)], [{}, 3]);   // third round of a reign, and the big mouth's
  k.curses = [{ id: "lips" }]; k.perk = "clock";
  assert.deepEqual(R.tells(m, k, LIST), { greedy: [true, false] });
  assert.deepEqual([R.hideSecs(m, k), R.writeSecs(m)], [R.N.hideSecs, R.N.writeSecs / 2]);   // the perk rushes the crowd instead
  const two = start(9);
  two.twists = {}; two.kings[1].reign = 1;
  const won = R.vote(two, [{ id: "mouth" }], [], []);
  assert.deepEqual(two.kings.map((q) => q.curses), [[], [won]]);
  two.kings[0].reign = 1;
  for (let i = 0; i < 20; i++) assert.ok(!R.curses(two).some((c) => c.id === "mouth"));   // one king has it, so the card isn't offered
  k.health = 0; R.endRound(m);
  assert.deepEqual(m.kings[0].curses, []);   // the curses fall with the king
});

test("a letter ban starts at 3 letters and gains one each round the king survives, to 5; every king has their own", () => {
  const m = R.newMatch({ players: 9, seed: 4, topics: LONG, kings: [0, 1] }), [a, b] = m.kings;
  m.twists = {}; a.reign = b.reign = 1;
  let card = null;
  while (!card) card = R.curses(m).find((c) => c.id === "letter");
  assert.equal(new Set(card.letters).size, 3);
  R.vote(m, [card], [], []);
  const seen = [];
  for (let i = 0; i < 4; i++) { R.startRound(m, C.lists); const list = C.lists[m.topic]; for (const k of m.kings) R.hide(m, k, list); R.land(m, list, []); R.endRound(m); seen.push(a.curses[0].letters.length); }
  assert.deepEqual(seen, [4, 5, 5, 5]);
  assert.equal(new Set(a.curses[0].letters).size, 5);
  assert.equal(card.letters.length, 3);
  assert.notEqual(a.curses[0].letters, b.curses[0].letters);
});

test("however many curses, on every question: the king has 5 answers or more to pick from, and the ones left follow every rule", () => {
  let combos = 0;
  for (const id of LONG) for (let seed = 1; seed <= 20; seed++) {
    const m = R.newMatch({ players: 4, seed, topics: Array(8).fill(id), kings: [0] }), [k] = m.kings, list = C.lists[id];
    m.twists = seed % 2 ? {} : { 1: "gold" };
    k.curses = [{ id: "letter", letters: R.shuffle({ r: seed }, "aiorstln".split("")).slice(0, 5) }, { id: "must" }];
    R.startRound(m, C.lists);
    const open = list.filter((_, i) => !R.problem(m, k, list, i)).map((x) => R.norm(x[0]));
    assert.ok(open.length >= 5, `${id} ${seed}`);
    assert.ok(open.every((t) => !k.banned.some((c) => t.includes(c)) && (!k.must || t.includes(k.must))));
    combos += Boolean(k.must);
  }
  assert.equal(combos, LONG.length * 20);   // letters make way for the combo, never the other way round
});

test("a strict question: a short list comes next, once, and the question it pushed back comes after it", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const m = R.newMatch({ players: 16, seed, topics: LONG, kings: [0, 1] }), [next, after] = m.topics.slice(0, 2), deck = [{ id: "strict" }];
    for (const k of m.kings) Object.assign(k, { reign: 2, curses: [{ id: "letter", letters: ["a", "s", "r"] }, { id: "must" }, { id: "ammo" }] });
    m.twists = {};
    R.perk(m, m.kings[0], "pick", after);   // perks first, as in a break
    R.vote(m, deck, [], C.strict);
    assert.ok(C.strict.includes(m.topics[0]));
    assert.deepEqual(m.topics.slice(1, 3), [after, next]);
    R.startRound(m, C.lists);
    assert.ok(m.bounties.length === 2 && C.lists[m.topic].length <= 12);
    assert.deepEqual([m.throws, m.kings.map((k) => [k.banned, k.must])], [1, [[[], null], [[], null]]]);   // one word each, ammo or not, and no letter curses on so few answers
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
  for (let r = 1; r <= 40; r++) { m.round = r; assert.ok(m.kings.every((q) => !R.perks(m, q, [{ id: "strict" }]).includes("pick"))); }   // a short list would push the question they pick back a round
  m.round = 2; m.twists = { 3: "strike" };
  k.reign = 1;
  assert.deepEqual([R.perks(m, k), R.curses(m)], [[], []]);
});

test("whispers are three uncommon answers the king may hide, the first one fitting a bounty", () => {
  for (const id of LONG) {
    const m = R.newMatch({ players: 4, seed: 2, topics: Array(8).fill(id), kings: [0] }), [k] = m.kings;
    k.curses = [{ id: "letter", letters: ["e"] }];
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
