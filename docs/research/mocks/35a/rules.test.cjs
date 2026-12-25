// node docs/research/mocks/35a/rules.test.cjs   (exits 1 on the first failure)
const assert = require("node:assert/strict");
const R = new Function(require("node:fs").readFileSync(__dirname + "/rules.js", "utf8") + "; return Potluck;")();   // the page loads it as a plain script
const THINGS = ["duck", "cat", "fish", "house", "tree", "car", "boat", "star", "cactus", "snail", "rocket", "ghost"];
const FAKES = ["lamp", "shoe", "banana", "frog", "crab", "kite", "bee", "drum"];
function setup(seed, n, rounds = 1) {
  const m = R.newMatch(seed, [...Array(n).keys()], FAKES);
  for (let r = 0; r < rounds; r++) {
    m.ids.forEach((p) => R.addDish(m, p, "draw", THINGS[(p + r * 5) % THINGS.length] + r));
    if (r < rounds - 1) { R.startRound(m); m.phase = "prep"; }
  }
  R.startRound(m);
  return m;
}
const t = (name, fn) => { fn(); console.log("ok  " + name); };
const give = (m, value) => {
  const p = m.holder, d = R.held(m, p).find((x) => R.canGive(m, p, x.id));
  const truth = m.ask === "who" ? d.author : R.nameOf(d);
  const lie = R.choices(m, d.id).find((v) => v !== truth);
  return R.claim(m, p, d.id, R.alive(m).find((q) => q !== p), value === "lie" ? lie : truth);
};

t("the deal: min(round, 3) each, none your own, at 3 to 8 players, 300 seeds", () => {
  for (let n = 3; n <= 8; n++) for (let seed = 1; seed <= 300; seed++) for (const rounds of [1, 2, 3, 4]) {
    const m = setup(seed, n, rounds);
    for (const p of m.ids) {
      const h = R.held(m, p);
      assert.equal(h.length, Math.min(rounds, 3));
      assert.ok(h.every((d) => d.author !== p), `own dish at n=${n} seed=${seed}`);
    }
    assert.ok(m.fuse >= 30 && m.fuse < 60);
  }
});
t("the same seed and moves give the same match", () => {
  const play = () => { const m = setup(42, 5); const log = []; for (let i = 0; i < 12 && m.phase === "turn"; i++) { give(m, i % 3 ? "true" : "lie"); log.push(JSON.stringify(R.resolve(m, i % 4 === 0 ? R.alive(m).find((p) => p !== m.pending.from) : null))); } return log.join(); };
  assert.equal(play(), play());
});
t("nobody calls: the dish moves unseen, the receiver is next and can't give it straight back", () => {
  const m = setup(7, 4), q = give(m, "true"), ev = R.resolve(m, null);
  assert.equal(ev.type, "pass"); assert.equal(m.dishes[q.id].at, q.to); assert.equal(m.holder, q.to);
  assert.equal(R.canGive(m, q.to, q.id), false);
  assert.equal(R.held(m, q.to).filter((d) => R.canGive(m, q.to, d.id)).length, 1);
  assert.equal(m.lives[q.from], 3);
});
t("a called true claim costs the caller a heart, and they take the dish and the turn", () => {
  const m = setup(7, 4), q = give(m, "true"), ev = R.resolve(m, q.to);
  assert.equal(ev.lost, q.to); assert.equal(m.lives[q.to], 2); assert.equal(m.lives[q.from], 3);
  assert.equal(m.dishes[q.id].at, q.to); assert.equal(m.holder, q.to);
});
t("a called false claim costs the giver a heart, and they keep the dish and the turn", () => {
  const m = setup(7, 4), q = give(m, "lie"), ev = R.resolve(m, q.to);
  assert.equal(q.ok, false); assert.equal(ev.lost, q.from); assert.equal(m.lives[q.from], 2);
  assert.equal(m.dishes[q.id].at, q.from); assert.equal(m.holder, q.from);
});
t("a lie nobody calls gets through", () => {
  const m = setup(9, 4), q = give(m, "lie"); R.resolve(m, null);
  assert.equal(m.lives[q.from], 3); assert.equal(m.dishes[q.id].at, q.to);
});
t("only the holder gives, only to someone alive and not themself, only a listed answer", () => {
  const m = setup(3, 4), p = m.holder, d = R.held(m, p)[0], o = m.ids.find((x) => x !== p), list = R.choices(m, d.id);
  assert.throws(() => R.claim(m, o, R.held(m, o)[0].id, p, list[0]));
  assert.throws(() => R.claim(m, p, d.id, p, list[0]));
  assert.throws(() => R.claim(m, p, d.id, o, "a made-up answer"));
  m.lives[o] = 0; assert.throws(() => R.claim(m, p, d.id, o, list[0]));
});
t("the answers: six, all different, the truth among them; who lists every player", () => {
  for (let seed = 1; seed <= 200; seed++) {
    const m = setup(seed, 5, 2), d = R.held(m, m.holder)[0], list = R.choices(m, d.id);
    assert.equal(new Set(list).size, list.length);
    assert.ok(list.includes(m.ask === "who" ? d.author : R.nameOf(d)));
    assert.equal(list.length, m.ask === "who" ? 5 : 6);
    assert.equal(R.choices(m, d.id), list);
  }
});
t("a scribble changes the name, and the old name is offered as a wrong answer", () => {
  const m = R.newMatch(5, [0, 1, 2], FAKES);
  m.ids.forEach((p) => R.addDish(m, p, "draw", THINGS[p]));
  R.addTwist(m, 0, "on fire", 1);
  assert.equal(R.nameOf(m.dishes[0]), "duck on fire");
  assert.throws(() => R.addTwist(m, 0, "on wheels", 0));
  R.startRound(m); m.ask = "what";
  assert.ok(R.choices(m, 0).includes("duck") && R.choices(m, 0).includes("duck on fire"));
});
t("four right in a row win a heart back, never past three", () => {
  const m = setup(11, 3); m.lives[0] = 1; m.streak[0] = 3; m.holder = 0;
  const q = give(m, "true"), ev = R.resolve(m, null);
  assert.deepEqual(ev.gained, [0]); assert.equal(m.lives[0], 2); assert.equal(m.streak[0], 0);
  const k = setup(11, 3); k.streak[k.holder] = 3; const p = k.holder; give(k, "true");
  assert.deepEqual(R.resolve(k, null).gained, []); assert.equal(k.lives[p], 3);
});
t("the cooker: runs only on a turn, costs the holder a heart, ends the round, and that player starts the next", () => {
  const m = setup(13, 4), p = m.holder;
  assert.equal(R.tick(m, 29), null);
  give(m, "true"); const left = m.fuse; assert.equal(R.tick(m, 100), null); assert.equal(m.fuse, left);
  R.resolve(m, null);
  const h = m.holder, ev = R.tick(m, 100);
  assert.equal(ev.lost, h); assert.equal(m.lives[h], 2); assert.equal(m.phase, "prep");
  m.ids.forEach((x) => R.addDish(m, x, "draw", "x" + x)); R.startRound(m);
  assert.equal(m.holder, h); assert.notEqual(p, undefined);
});
t("a new holder gets at least 8, then 6, 4, 2 seconds, then nothing extra", () => {
  const m = setup(17, 4), got = [];
  for (let i = 0; i < 6; i++) { m.fuse = 0.5; give(m, "true"); R.resolve(m, null); got.push(m.fuse); }
  assert.deepEqual(got, [8, 6, 4, 2, 0.5, 0.5]);
});
t("out at no hearts: their dishes go back to the kitchen; last one alive wins", () => {
  const m = setup(19, 3), p = m.holder; m.lives[p] = 1;
  const q = give(m, "lie"), ev = R.resolve(m, q.to);
  assert.equal(ev.out, p); assert.deepEqual(m.out, [p]); assert.equal(R.held(m, p).length, 0);
  assert.equal(m.holder, q.to); assert.equal(m.phase, "turn");
  const o = R.alive(m).find((x) => x !== m.holder); m.lives[o] = 1; m.holder = o;
  if (!R.held(m, o).length) m.dishes.find((d) => d.at === null).at = o;
  m.fresh = null; const q2 = give(m, "lie"); R.resolve(m, q2.to);
  assert.equal(m.phase, "over"); assert.equal(R.winner(m), q2.to); assert.equal(R.standings(m)[0], q2.to);
});
t("a holder with nothing in front of them is served one from the kitchen", () => {
  const m = setup(23, 4), a = m.holder; m.lives[a] = 1;
  const q = give(m, "true"); R.resolve(m, null);        // a now holds nothing
  m.holder = q.to; m.fresh = null;
  const d = R.held(m, q.to)[0]; m.ask = "what";
  R.claim(m, q.to, d.id, a, R.choices(m, d.id).find((v) => v !== R.nameOf(d)));
  m.lives[q.to] = 1; const ev = R.resolve(m, a);       // q.to lied, is out; a takes the turn with an empty place
  assert.equal(ev.out, q.to); assert.equal(m.holder, a); assert.notEqual(ev.served, null); assert.equal(m.dishes[ev.served].at, a);
});
t("a swap: knocked-out players only, once a round, two different players' dishes, not during a call", () => {
  const m = setup(29, 4); m.lives[3] = 0; m.out.push(3); m.dishes.forEach((d) => { if (d.at === 3) d.at = null; });
  if (m.holder === 3) m.holder = 0;
  const a = R.held(m, 0)[0], b = R.held(m, 1)[0];
  assert.equal(R.canSwap(m, 2, a.id, b.id), false);
  R.swap(m, 3, a.id, b.id); assert.equal(a.at, 1); assert.equal(b.at, 0);
  assert.throws(() => R.swap(m, 3, a.id, b.id));
});
t("3,000 random matches at 3 to 8 players end with one winner, hearts between 0 and 3", () => {
  let turns = 0;
  for (let n = 3; n <= 8; n++) for (let seed = 1; seed <= 500; seed++) {
    const m = R.newMatch(seed, [...Array(n).keys()], FAKES), r = R.rng(seed + 99);
    let guard = 0;
    while (m.phase !== "over") {
      assert.ok(++guard < 5000);
      if (m.phase === "prep") {
        m.ids.forEach((p) => R.addDish(m, p, "draw", "t" + m.dishes.length));
        R.alive(m).forEach((p) => { const d = m.dishes.find((x) => x.author !== p && x.twists.length < 2); if (m.round && d) R.addTwist(m, d.id, "on fire", p); });
        R.startRound(m);
      } else if (m.phase === "turn") {
        if (r() < 0.15) { R.tick(m, 20); continue; }
        const g = m.out.find((x) => !m.swapped[x]), on = m.dishes.filter((d) => d.at !== null);
        if (g !== undefined && r() < 0.3) { const x = on[0], y = on.find((d) => d.at !== x.at); if (y) R.swap(m, g, x.id, y.id); }
        const p = m.holder, mine = R.held(m, p).filter((d) => R.canGive(m, p, d.id));
        assert.ok(mine.length > 0, "the holder has a dish to give");
        const d = mine[Math.floor(r() * mine.length)], list = R.choices(m, d.id), others = R.alive(m).filter((x) => x !== p);
        R.claim(m, p, d.id, others[Math.floor(r() * others.length)], list[Math.floor(r() * list.length)]); turns++;
      } else R.resolve(m, r() < 0.35 ? R.alive(m).filter((x) => x !== m.pending.from)[0] : null);
      m.ids.forEach((p) => assert.ok(m.lives[p] >= 0 && m.lives[p] <= 3));
    }
    assert.equal(R.alive(m).length, 1); assert.equal(m.out.length, n - 1);
    assert.equal(new Set(R.standings(m)).size, n);
  }
  console.log("    turns played: " + turns);
});
console.log("all passed");
