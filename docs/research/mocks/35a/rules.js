// Potluck (working name), M35: the rules, with no page in them. The mock page and rules.test.js both load this file.
// The same seed and the same moves always give the same match.
globalThis.Potluck = (() => {
  const N = {
    lives: 3,            // hearts each
    streak: 4,           // right in a row to win a heart back
    held: 3,             // most dishes dealt to a player at a round's start
    fuse: [30, 60],      // seconds the cooker lasts, drawn per round, never shown
    grace: [8, 6, 4, 2], // least seconds a new holder gets, the 1st, 2nd, 3rd and 4th time it is needed in a round
    options: 6,          // answers to tap from
    who: 1 / 3           // share of turns that ask who made it, not what it is
  };

  function rng(seed) {   // mulberry32
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), a | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(list, rand) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const fail = (why) => { throw new Error(why); };

  function newMatch(seed, ids, fakes) {
    return {
      rand: rng(seed), ids: ids.slice(), fakes: (fakes || []).slice(),
      lives: Object.fromEntries(ids.map((p) => [p, N.lives])),
      streak: Object.fromEntries(ids.map((p) => [p, 0])),
      dishes: [], out: [], round: 0, seq: 0, graces: 0, fuse: 0,
      holder: null, loser: null, fresh: null, ask: null, pending: null, opts: null, swapped: {},
      phase: "prep"       // prep (drawing, looking), turn, call, over
    };
  }
  const alive = (m) => m.ids.filter((p) => m.lives[p] > 0);
  const held = (m, p) => m.dishes.filter((d) => d.at === p).sort((a, b) => a.seq - b.seq);
  const nameOf = (d) => [d.base].concat(d.twists).join(" ");
  const winner = (m) => { const a = alive(m); return a.length === 1 ? a[0] : null; };
  const standings = (m) => alive(m).concat(m.out.slice().reverse());

  // kind "draw": base is the thing drawn. kind "ask": base is the answer, prompt the question.
  function addDish(m, author, kind, base, prompt) {
    const d = { id: m.dishes.length, kind, base, prompt: prompt || null, author, twists: [], twistBy: [], at: null, seq: 0, born: m.round };
    m.dishes.push(d);
    return d;
  }
  function addTwist(m, id, twist, by) {
    const d = m.dishes[id];
    if (d.kind !== "draw") fail("only a drawing takes a scribble");
    if (d.author === by) fail("not your own drawing");
    d.twists.push(twist); d.twistBy.push(by);
  }

  function hurt(m, p) {
    m.lives[p]--; m.streak[p] = 0;
    if (m.lives[p] === 0) { m.out.push(p); m.dishes.forEach((d) => { if (d.at === p) d.at = null; }); }
    return m.lives[p] === 0;
  }
  function bump(m, p) {   // one more right in a row; true when it wins a heart back
    if (++m.streak[p] < N.streak) return false;
    m.streak[p] = 0;
    if (m.lives[p] >= N.lives) return false;
    m.lives[p]++;
    return true;
  }
  function take(m, d, p) { d.at = p; d.seq = ++m.seq; }
  function giveGrace(m) {
    const g = N.grace[m.graces];
    if (g !== undefined && m.fuse < g) { m.fuse = g; m.graces++; }
  }

  // Deals the round: each living player gets min(round, 3) dishes, the newest first, never one they made if it can be helped.
  function startRound(m) {
    if (m.phase !== "prep") fail("a round is running");
    m.round++;
    const a = alive(m);
    const fresh = shuffle(m.dishes.filter((d) => d.born === m.round - 1), m.rand);
    const older = shuffle(m.dishes.filter((d) => d.born !== m.round - 1), m.rand);
    const all = fresh.concat(older);
    const each = Math.min(m.round, N.held, Math.floor(all.length / a.length));
    if (each < 1) fail("not a dish each");
    const picked = all.slice(0, each * a.length);
    const best = shuffle(picked, m.rand);
    const owner = (i) => a[Math.floor(i / each)];
    for (let i = 0; i < best.length; i++) {            // a player's own dish is swapped with one that suits both places
      if (best[i].author !== owner(i)) continue;
      const j = best.findIndex((d, k) => d.author !== owner(i) && best[i].author !== owner(k));
      if (j >= 0) [best[i], best[j]] = [best[j], best[i]];
    }
    m.dishes.forEach((d) => { d.at = null; });
    best.forEach((d, i) => take(m, d, a[Math.floor(i / each)]));
    m.fuse = N.fuse[0] + m.rand() * (N.fuse[1] - N.fuse[0]);
    m.graces = 0; m.fresh = null; m.swapped = {}; m.opts = null;
    m.holder = m.loser !== null && m.lives[m.loser] > 0 ? m.loser : a[Math.floor(m.rand() * a.length)];
    m.ask = m.rand() < N.who ? "who" : "what";
    m.phase = "turn";
  }

  // The holder may give any dish in front of them but the one that has just arrived (unless it is their only one).
  function canGive(m, p, id) {
    const d = m.dishes[id];
    if (m.phase !== "turn" || p !== m.holder || !d || d.at !== p) return false;
    return held(m, p).length === 1 || id !== m.fresh;
  }
  const truthOf = (d, ask) => (ask === "who" ? d.author : nameOf(d));

  // The answers to tap from, the right one always among them. "who": every player. "what": other dishes on the table,
  // the dish's name before its last scribble, and made-up ones.
  function choices(m, id) {
    if (m.opts && m.opts.id === id && m.opts.ask === m.ask) return m.opts.list;
    const d = m.dishes[id];
    let list;
    if (m.ask === "who") list = m.ids.slice();
    else {
      const truth = nameOf(d);
      const set = [truth];
      const add = (name) => { if (set.length < N.options && !set.includes(name)) set.push(name); };
      if (d.twists.length) add([d.base].concat(d.twists.slice(0, -1)).join(" "));
      const others = shuffle(m.dishes.filter((o) => o.at !== null && o.id !== id).map(nameOf), m.rand);
      others.slice(0, 3).forEach(add);
      shuffle(m.fakes, m.rand).forEach(add);
      others.forEach(add);
      list = shuffle(set, m.rand);
    }
    m.opts = { id, ask: m.ask, list };
    return list;
  }

  function claim(m, p, id, to, value) {
    if (!canGive(m, p, id)) fail("can't give that dish");
    if (to === p || !(m.lives[to] > 0)) fail("can't give it to them");
    if (!choices(m, id).includes(value)) fail("not one of the answers");
    m.pending = { from: p, to, id, ask: m.ask, value, ok: value === truthOf(m.dishes[id], m.ask) };
    m.phase = "call";
    return m.pending;
  }

  // caller null: nobody called, the dish moves on unseen. Otherwise the lid comes off: a true claim costs the caller
  // a heart, a false one costs the giver; whoever lost it keeps the dish and goes next.
  function resolve(m, caller) {
    const q = m.pending;
    if (m.phase !== "call" || !q) fail("nothing to call");
    const d = m.dishes[q.id];
    const ev = { type: caller === null ? "pass" : "call", from: q.from, to: q.to, id: q.id, ask: q.ask, value: q.value, ok: q.ok, caller, lost: null, out: null, gained: [], served: null };
    if (caller === null) {
      take(m, d, q.to); m.fresh = d.id; m.holder = q.to;
      if (bump(m, q.from)) ev.gained.push(q.from);
    } else {
      if (caller === q.from || !(m.lives[caller] > 0)) fail("can't call");
      const loser = q.ok ? caller : q.from, other = q.ok ? q.from : caller;
      ev.lost = loser;
      if (bump(m, other)) ev.gained.push(other);
      if (hurt(m, loser)) { ev.out = loser; m.holder = other; m.fresh = null; }
      else { take(m, d, loser); m.fresh = d.id; m.holder = loser; }
    }
    m.pending = null; m.opts = null;
    if (winner(m) !== null) { m.phase = "over"; return ev; }
    if (!held(m, m.holder).length) {       // nothing in front of them: one comes out of the kitchen, shown to everyone
      const pantry = m.dishes.filter((o) => o.at === null);
      if (pantry.length) { const s = pantry[Math.floor(m.rand() * pantry.length)]; take(m, s, m.holder); m.fresh = null; ev.served = s.id; }
      else m.holder = alive(m).find((p) => held(m, p).length);
    }
    giveGrace(m);
    m.ask = m.rand() < N.who ? "who" : "what";
    m.phase = "turn";
    return ev;
  }

  // The clock runs only while someone is choosing. When it runs out, the holder loses a heart and the round ends.
  function tick(m, seconds) {
    if (m.phase !== "turn") return null;
    m.fuse -= seconds;
    if (m.fuse > 0) return null;
    const p = m.holder;
    const out = hurt(m, p);
    m.loser = p; m.opts = null;
    m.phase = winner(m) !== null ? "over" : "prep";
    return { type: "boom", lost: p, out: out ? p : null };
  }

  // A knocked-out player, once a round, swaps two dishes that sit in front of two different players. Everyone sees it.
  function canSwap(m, ghost, a, b) {
    const x = m.dishes[a], y = m.dishes[b];
    return m.phase === "turn" && m.out.includes(ghost) && !m.swapped[ghost] && !!x && !!y &&
      x.at !== null && y.at !== null && x.at !== y.at;
  }
  function swap(m, ghost, a, b) {
    if (!canSwap(m, ghost, a, b)) fail("can't swap those");
    const x = m.dishes[a], y = m.dishes[b];
    [x.at, y.at] = [y.at, x.at];
    [x.seq, y.seq] = [y.seq, x.seq];
    m.swapped[ghost] = true;
  }

  return { N, rng, shuffle, newMatch, alive, held, nameOf, winner, standings, addDish, addTwist, startRound, canGive, choices, claim, resolve, tick, canSwap, swap };
})();

