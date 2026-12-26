// Overthrown (working name), M47: the rules, with no page in them. The page, bots.js and rules.test.mjs load this file.
// A match is plain JSON, its random state included, so the same seed and the same moves always give the same match.
globalThis.Overthrown = (() => {
  const N = {
    players: [3, 16],
    twoKingsFrom: 9,          // players; from here the crowd splits in two and each half has its own king
    rounds: 8,                // the lobby's default
    hearts: 2,
    letters: [0, 6, 3, 1],    // starting letters offered in a king's 1st, 2nd, 3rd and later rounds; 0 is any
    waves: [1, 2, 3],         // waves of shots in a king's 1st, 2nd and later rounds
    findable: 6,              // a letter is offered only if this many common or uncommon answers start with it
    survive: 2,               // a king's pay for each wave nobody hits them in: 2, 4, then 6 a round
    shot: [1, 2, 3],          // what a common, uncommon and rare shot pays, hit or miss
    hit: 5,
    throne: 2,                // for taking it with your own hit
    trap: 2,                  // the king's pay for each player who throws the trap word; the thrower gets nothing
    maxBans: 2,               // forbidden letters on one king
    cards: 3,                 // curses to vote on
    typoFrom: 4,              // letters a typed answer needs before one typo is forgiven
    hideSecs: 30, waveSecs: 20, voteSecs: 12, hurry: 0.5,
    rush: [0.75, 6]           // once this share of players has locked in, the rest get at most this many seconds
  };
  const BANNABLE = "aeiorstln".split("");

  function roll(m) {   // mulberry32, its state kept in the match
    m.r = (m.r + 0x6d2b79f5) >>> 0;
    let t = Math.imul(m.r ^ (m.r >>> 15), m.r | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function shuffle(m, list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(roll(m) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const by = (list, r) => list[Math.min(r, list.length - 1)];
  const norm = (s) => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/\p{P}/gu, "").replace(/\s+/g, " ").trim();
  const size = (name) => norm(name).replace(/ /g, "").length;

  function oneOff(a, b) {   // one letter missing, extra or wrong, or two neighbours swapped
    if (Math.abs(a.length - b.length) > 1 || a === b) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  // A list is [[name, tier 0 to 2, ...other names], ...]. The answer's place in it, or -1.
  function find(list, text) {
    const t = norm(text);
    if (!t) return -1;
    const exact = list.findIndex(([name, , ...more]) => norm(name) === t || more.some((x) => norm(x) === t));
    if (exact >= 0 || t.length < N.typoFrom) return exact;
    return list.findIndex(([name, , ...more]) => oneOff(norm(name), t) || more.some((x) => oneOff(norm(x), t)));
  }

  const king = (p, side) => ({ p, side, hearts: N.hearts, reign: 0, curses: [], shield: null, shielded: false, hits: {} });

  function newMatch({ players, seed, rounds = N.rounds, topics, first, last }) {
    if (players < N.players[0] || players > N.players[1]) throw new Error("Overthrown takes 3 to 16 players");
    const m = { r: seed >>> 0, rounds, round: 0, score: Array(players).fill(0), side: Array(players).fill(0), kings: [], topics: [] };
    let order = shuffle(m, [...Array(players).keys()]);
    if (first !== undefined) order = [first, ...order.filter((p) => p !== first)];   // starts as a king
    if (last !== undefined) order = [...order.filter((p) => p !== last), last];      // starts in a crowd
    const sides = players >= N.twoKingsFrom ? 2 : 1;
    order.forEach((p, i) => { m.side[p] = i % sides; });
    m.kings = order.slice(0, sides).map((p, s) => king(p, s));
    m.topics = shuffle(m, topics);
    if (m.topics.length < rounds) throw new Error("a match needs a question for every round");
    return m;
  }

  const isKing = (m, p) => m.kings.some((k) => k.p === p);
  const crowd = (m, side) => m.side.flatMap((s, p) => (s === side && !isKing(m, p) ? [p] : []));
  const bans = (k) => k.curses.filter((c) => c.id === "letter").map((c) => c.letter);
  const has = (k, id) => k.curses.some((c) => c.id === id);

  // Why an answer can't be used in this kingdom this round, or null. It binds the king and the shots alike.
  function problem(k, list, i) {
    const name = norm(list[i][0]), ban = bans(k).find((c) => name.includes(c));
    if (ban) return "has the letter " + ban.toUpperCase();
    if (k.start.length && !k.start.includes(name[0])) return "has to start with " + k.start.map((c) => c.toUpperCase()).join(", ");
    return null;
  }
  // Why a shot can't be thrown, or null: the same, and nothing thrown at that king before this round, right or wrong.
  function shotProblem(k, list, i) {
    return k.missed.includes(i) ? "was already thrown" : problem(k, list, i);
  }

  function startLetters(m, k, list) {
    const n = by(N.letters, k.reign);
    if (!n) return [];
    const count = {};
    for (const [name, tier] of list) {
      const t = norm(name);
      if (tier < 2 && /^[a-z]/.test(t) && !bans(k).some((c) => t.includes(c))) count[t[0]] = (count[t[0]] || 0) + 1;
    }
    const good = Object.keys(count).filter((c) => count[c] >= N.findable).sort();
    if (good.length) return shuffle(m, good).slice(0, n).sort();
    const full = Object.keys(count).sort((a, b) => count[b] - count[a] || (a < b ? -1 : 1)), out = [];   // too few left on any letter:
    for (let left = N.findable; left > 0 && full.length; left -= count[out[out.length - 1]]) out.push(full.shift());   // the fullest ones, until enough
    return out.sort();
  }
  function startRound(m, lists) {
    m.round++;
    m.topic = m.topics[m.round - 1];
    m.wave = 0;
    for (const k of m.kings)
      Object.assign(k, { start: startLetters(m, k, lists[m.topic]), waves: by(N.waves, k.reign), answer: null, trap: null, raid: null, found: null, missed: [], held: 0 });
  }

  // The king locks an answer. No answer: the game picks a common one.
  function hide(m, k, list, answer = null) {
    if (answer === null) {
      const legal = list.flatMap((x, i) => (problem(k, list, i) ? [] : [i]));
      const common = legal.filter((i) => list[i][1] === 0), from = common.length ? common : legal;
      answer = from[Math.floor(roll(m) * from.length)];
    }
    if (problem(k, list, answer)) throw new Error("that answer " + problem(k, list, answer));
    k.answer = answer;
  }
  // Between rounds, while the crowd votes on a curse, the king may shield against one of them for the next round. Once a reign.
  function shield(m, k, p) {
    if (k.shielded) throw new Error("the shield is spent");
    if (m.side[p] !== k.side || isKing(m, p)) throw new Error("shield someone in your crowd");
    k.shielded = true; k.shield = p;
  }
  // While the crowd picks its throw in every wave after the first, the king plants a trap for that wave.
  function trapProblem(k, list, i) {
    return i === k.answer ? "is your own answer" : shotProblem(k, list, i);
  }
  function trap(m, k, list, i) {
    if (m.wave === 0) throw new Error("no trap in the first wave");
    if (i !== null && trapProblem(k, list, i)) throw new Error("that trap " + trapProblem(k, list, i));
    k.trap = i;
  }

  // With two kings, each also guesses the other's answer once a round. The other king's own limits bind the guess.
  function raid(m, k, list, i) {
    const foe = m.kings.find((x) => x !== k);
    if (!foe) throw new Error("no other king to raid");
    if (i !== null && problem(foe, list, i)) throw new Error("that raid " + problem(foe, list, i));
    k.raid = i;
  }

  const open = (m, k) => k.found === null && m.wave < k.waves;   // can still be hit in the wave being thrown
  const roundOver = (m) => !m.kings.some((k) => open(m, k));
  const target = (m, p) => m.kings[m.side[p]];   // the king a player in the crowd throws at

  // One wave: shots are [{ p, i, t }] from the crowd, i a place in the list and t when it was locked. All land at once.
  // With two kings, the first wave also settles the raid: each king's one guess at the other king's answer.
  function wave(m, list, shots) {
    const out = [], hits = new Map();
    const hit = (k, e) => { e.kind = "hit"; e.pts += N.hit; hits.set(k.p, [...(hits.get(k.p) || []), e]); };
    for (const s of shots) {
      if (isKing(m, s.p)) throw new Error("a king doesn't throw with the crowd");
      const k = target(m, s.p), e = { ...s, king: k.p, kind: "miss", pts: by(N.shot, list[s.i][1]) };
      if (shotProblem(k, list, s.i)) throw new Error("that shot " + shotProblem(k, list, s.i));
      if (!open(m, k)) e.kind = "late";                 // the king is done for the round: the word still pays
      else if (s.p === k.shield) e.kind = "shield";     // nobody learns if it was right, so it isn't crossed off
      else if (s.i === k.trap) { e.kind = "trap"; e.pts = 0; }
      else if (s.i === k.answer) hit(k, e);
      out.push(e);
    }
    if (m.wave === 0 && m.kings.length === 2) {
      const [a, b] = m.kings, right = [a.raid === b.answer, b.raid === a.answer];
      [[a, b], [b, a]].forEach(([k, foe], n) => {
        if (k.raid === null) return;
        const e = { p: k.p, i: k.raid, t: 0, king: foe.p, kind: "raid", pts: 0 };
        if (right[0] && right[1]) e.kind = "clash";     // both right: the blows cancel, nobody is hurt
        else if (right[n]) hit(foe, e);
        out.push(e);
      });
    }
    for (const e of out) {
      m.score[e.p] += e.pts;
      const k = m.kings.find((x) => x.p === e.king);
      if (e.kind === "trap") m.score[k.p] += N.trap;
      if (["miss", "late", "trap"].includes(e.kind) && !k.missed.includes(e.i)) k.missed.push(e.i);
    }
    for (const k of m.kings) {
      if (hits.has(k.p)) {
        k.found = { wave: m.wave, by: hits.get(k.p).map((e) => ({ p: e.p, t: e.t })) };
        k.hearts--;   // one heart, however many hit
        k.missed.push(k.answer);
        for (const { p } of k.found.by) if (!isKing(m, p)) k.hits[p] = (k.hits[p] || 0) + 1;
      } else if (open(m, k)) { m.score[k.p] += N.survive; k.held++; }
    }
    for (const k of m.kings) k.trap = null;
    m.wave++;
    return out;
  }

  // Who takes a fallen king's throne: of the crowd who landed the last hit, the one with the most hits this reign, then
  // the faster. When only the other king landed it, the crowd's most hits, then its lowest score.
  function heir(m, k) {
    const c = crowd(m, k.side), last = k.found.by.filter((x) => c.includes(x.p)), n = (p) => k.hits[p] || 0;
    if (last.length) return last.sort((a, b) => n(b.p) - n(a.p) || a.t - b.t || a.p - b.p)[0].p;
    return c.sort((a, b) => n(b) - n(a) || m.score[a] - m.score[b] || a - b)[0];
  }
  // Swaps the fallen kings. The new reigns start next round.
  function endRound(m) {
    const out = [], next = [];
    for (const k of m.kings) {
      if (k.found === null) out.push({ kind: "survived", king: k.p, side: k.side });
      k.shield = null;
      if (k.hearts > 0) { k.reign++; next.push(k); continue; }
      const p = heir(m, k), own = k.found.by.some((x) => x.p === p);
      if (own) m.score[p] += N.throne;
      out.push({ kind: "fell", king: k.p, side: k.side, heir: p, own });
      next.push(king(p, k.side));
    }
    m.kings = next;
    return out;
  }
  const matchOver = (m) => m.round >= m.rounds;

  // The cards a crowd votes on after its king keeps the throne. Curses stack until the king falls.
  function cards(m, k) {
    const deck = ["lips", "mouth", "hurry"].filter((id) => !has(k, id)).map((id) => ({ id }));
    if (bans(k).length < N.maxBans)
      for (const letter of shuffle(m, BANNABLE.filter((c) => !bans(k).includes(c))).slice(0, 2)) deck.push({ id: "letter", letter });
    return shuffle(m, deck).slice(0, N.cards);
  }
  // votes are card numbers. Most votes wins; a tie, or no votes, is drawn.
  function curse(m, k, deck, votes) {
    const n = deck.map((_, i) => votes.filter((v) => v === i).length), top = Math.max(...n);
    const best = deck.filter((_, i) => n[i] === top), c = best[Math.floor(roll(m) * best.length)];
    k.curses.push(c);
    return c;
  }
  // What the crowd is told about the answer, by curse.
  const tells = (k, list) => ({
    tier: has(k, "lips") && k.answer !== null ? list[k.answer][1] : null,
    size: has(k, "mouth") && k.answer !== null ? size(list[k.answer][0]) : null
  });
  const rushed = (locked, players) => locked >= Math.ceil(players * N.rush[0]);
  const hideSecs = (k) => N.hideSecs * (has(k, "hurry") ? N.hurry : 1);

  return { N, roll, shuffle, norm, size, find, newMatch, isKing, crowd, bans, has, problem, shotProblem, startRound, hide, shield, trap, trapProblem, raid, rushed, open, roundOver, target, wave, endRound, matchOver, cards, curse, tells, hideSecs };
})();
