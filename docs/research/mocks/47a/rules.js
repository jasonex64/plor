// Overthrown (working name), M47: the rules, with no page in them. The page, bots.js and rules.test.mjs load this file.
// A match is plain JSON, its random state included, so the same seed and the same moves always give the same match.
globalThis.Overthrown = (() => {
  const N = {
    players: [3, 16],
    twoKingsFrom: 9,          // players; from here the crowd splits in two and each half has its own king
    rounds: 8,                // the lobby's default
    health: 8,                // a king's, for each player in their crowd
    throws: [1, 2, 3],        // words each player throws in a king's 1st, 2nd and later rounds
    word: 1,                  // a word's damage before upgrades. Damage is also the thrower's points
    crit: 5,                  // more for the king's own answer, and the king's bounty on top if they went for one
    stay: [2, 4, 6, 8],       // a king's pay for still standing after their 1st, 2nd, 3rd and later rounds
    throne: 2,                // for taking it with your own throw
    trap: 2,                  // the king's pay for each player who throws the trap word; the thrower gets nothing
    small: [1, 12, 40],       // the easy bounty: its pay, and the fewest and most common answers that fit it
    big: [3, 4, 11],          // the narrow one, the same
    rush: 3, last: 2,         // a gold rush triples the bounties; the last round doubles every point
    call: 2,                  // tall tale: for calling the king's clue right, and the king's pay for each wrong call
    quest: 3,                 // for doing your own quest, hit or miss
    accuse: [2, 4], suspect: 3,   // who threw it: a right guess pays a player and the king; the thrower, if the king is wrong
    hunt: [3, 5],             // king strikes back: the king throws one word for each player hiding, within these
    safe: 2, caught: 2,       // in that round: for staying hidden, plus the bounty; and the king's pay for each one found
    armor: 1, heal: 0.25,     // perks: off every word's damage; the share of full health a king gets back
    copy: 1,                  // the copycats perk: the king's pay for each word that more than one player threw, a player
    ideas: 3,                 // obscure answers the whisper perk suggests
    cards: 3,                 // curses, perks or upgrades to pick from
    typoFrom: 4,              // letters a typed answer needs before one typo is forgiven
    writeSecs: 45, clueSecs: 30, accuseSecs: 25, breakSecs: 25, hurry: 0.5,
    lastFew: [0.75, 15]       // once this share of players has locked in, the rest get at most this many seconds
  };
  const TWISTS = ["strike", "tale", "gold", "masks"], PERKS = ["shield", "whisper", "pick", "double", "copy", "armor", "heal"], CURSES = ["letter", "hurry", "mouth", "lips", "ammo", "strict"];
  // What a player can add to their own throws for the rest of the match: when it counts, and the damage it adds.
  const UPGRADES = {
    common: { more: 1, on: (m, list, i) => list[i][1] === 0 },
    deep: { more: 2, on: (m, list, i) => list[i][1] > 0 },
    piece: { more: 3, on: (m, list, i, x) => norm(list[i][0]).includes(x) },   // x is a few letters in a row
    words: { more: 1, on: (m, list, i) => norm(list[i][0]).includes(" ") },
    long: { more: 1, on: (m, list, i) => size(list[i][0]) >= 10 },
    greedy: { more: 2, on: (m, list, i) => bounty(m, list, i) > 0 },
    sharp: { more: 5, crit: true, on: (m, list, i, x, crit) => crit }
  };
  // One player's own goal for a round, secret, on top of the damage. `all` is every word thrown in their kingdom.
  const QUESTS = {
    long: { needs: 1, done: (list, is) => is.some((i) => size(list[i][0]) >= 12) },
    short: { needs: 1, done: (list, is) => is.some((i) => size(list[i][0]) <= 4) },
    rare: { needs: 1, done: (list, is) => is.some((i) => list[i][1] > 0) },
    twin: { needs: 1, done: (list, is, all) => is.some((i) => all.filter((x) => x === i).length > 1) },
    solo: { needs: 2, done: (list, is, all) => is.length > 1 && is.every((i) => all.filter((x) => x === i).length === 1) },
    letter: { needs: 2, done: (list, is) => is.some((i, a) => is.some((j, b) => a < b && norm(list[i][0])[0] === norm(list[j][0])[0])) }
  };
  const PIECES = ["an", "ar", "at", "ch", "co", "er", "in", "le", "on", "or", "ra", "st"];
  const BANNABLE = "aiorstln".split("");   // not e: too few words are left without one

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
  const plain = new Map();   // names are read thousands of times a match
  const norm = (s) => plain.get(s) ?? plain.set(s, simplify(s)).get(s);
  const simplify = (s) => s.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/\p{P}/gu, "").replace(/\s+/g, " ").trim();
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

  // What a bounty can ask of an answer. The page writes the words for each kind.
  const FITS = {
    start: (t, x) => t[0] === x,
    words: (t, x) => t.split(" ").length === x,
    double: (t) => /(\p{L})\1/u.test(t),
    short: (t, x) => t.replace(/ /g, "").length <= x,
    long: (t, x) => t.replace(/ /g, "").length >= x
  };
  const fits = (b, list, i) => FITS[b.kind](norm(list[i][0]), b.x);
  const bounty = (m, list, i) => m.bounties.reduce((n, b) => n + (fits(b, list, i) ? b.pay : 0), 0);

  const king = (p, side) => ({ p, side, health: 0, full: 0, reign: 0, curse: null, perk: null, lastPerk: null, shield: null, dealt: {} });

  const crown = (m, k) => { k.full = k.health = N.health * crowd(m, k.side).length; };
  function newMatch({ players, seed, rounds = N.rounds, topics, first, last }) {
    if (players < N.players[0] || players > N.players[1]) throw new Error("Overthrown takes 3 to 16 players");
    const m = { r: seed >>> 0, rounds, round: 0, score: Array(players).fill(0), side: Array(players).fill(0), kings: [], topics: [], twists: {}, upgrades: Array.from({ length: players }, () => []) };
    let order = shuffle(m, [...Array(players).keys()]);
    if (first !== undefined) order = [first, ...order.filter((p) => p !== first)];   // starts as a king
    if (last !== undefined) order = [...order.filter((p) => p !== last), last];      // starts in a crowd
    const sides = players >= N.twoKingsFrom ? 2 : 1;
    order.forEach((p, i) => { m.side[p] = i % sides; });
    m.kings = order.slice(0, sides).map((p, s) => king(p, s));
    for (const k of m.kings) crown(m, k);
    m.topics = shuffle(m, topics);
    if (m.topics.length < rounds) throw new Error("a match needs a question for every round");
    const deck = shuffle(m, TWISTS);   // every second round has a twist, and the last is the last stand
    for (let n = 2; n < rounds; n += 2) m.twists[n] = deck[(n / 2 - 1) % deck.length];
    m.twists[rounds] = "last";
    return m;
  }

  const isKing = (m, p) => m.kings.some((k) => k.p === p);
  const crowd = (m, side) => m.side.flatMap((s, p) => (s === side && !isKing(m, p) ? [p] : []));
  const target = (m, p) => m.kings[m.side[p]];   // the king a player in the crowd throws at
  const has = (k, id) => k.curse?.id === id;
  const worth = (m) => (m.twist === "last" ? N.last : 1);   // the last round pays double

  // Why the king can't hide an answer, or null. A gold rush king has to go for a bounty.
  function problem(m, k, list, i) {
    if (has(k, "letter") && norm(list[i][0]).includes(k.curse.letter)) return "has the letter " + k.curse.letter.toUpperCase();
    if (m.twist === "gold" && !bounty(m, list, i)) return "doesn't fit a bounty";
    return null;
  }

  // Two bounties a question, an easy one and a narrow one, counted on the common answers no curse forbids.
  function deal(m, list) {
    const open = list.flatMap(([name, tier]) => { const t = norm(name); return tier === 0 && !m.kings.some((k) => has(k, "letter") && t.includes(k.curse.letter)) ? [t] : []; });
    const letters = [...new Set(open.map((t) => t[0]))].filter((c) => /[a-z]/.test(c)).sort();
    const all = [...letters.map((x) => ({ kind: "start", x })), { kind: "words", x: 2 }, { kind: "words", x: 1 }, { kind: "double" }, { kind: "short", x: 5 }, { kind: "long", x: 11 }]
      .map((b) => ({ b, n: open.filter((t) => FITS[b.kind](t, b.x)).length })).filter((c) => c.n && c.n < open.length);
    return [N.small, N.big].reduce((out, [pay, low, high]) => {
      const other = all.filter((c) => !out.some((o) => o.kind === c.b.kind)), left = other.length ? other : all.filter((c) => !out.some((o) => o.x === c.b.x)), off = (c) => Math.max(low - c.n, c.n - high, 0);
      const near = Math.min(...left.map(off));   // none in range: the nearest to it
      const { b } = shuffle(m, left.filter((c) => off(c) === near))[0];
      return [...out, { ...b, pay }];
    }, []);
  }
  function startRound(m, lists) {
    m.round++;
    m.topic = m.topics[m.round - 1];
    m.twist = m.twists[m.round] || null;
    for (const k of m.kings) {
      Object.assign(k, { throws: Math.max(by(N.throws, k.reign), m.twist === "tale" ? 2 : 1) + (has(k, "ammo") ? 1 : 0), answer: null, trap: null, raid: null, clue: null, down: null });
    }
    m.bounties = deal(m, lists[m.topic]);
    const times = m.twist === "gold" ? N.rush : 1;
    m.quests = m.score.map((_, p) => {
      if (isKing(m, p) || m.twist === "strike") return null;
      const can = Object.keys(QUESTS).filter((id) => QUESTS[id].needs <= target(m, p).throws && lists[m.topic].filter((_, i) => QUESTS[id].needs > 1 || id === "twin" || QUESTS[id].done(lists[m.topic], [i], [])).length >= N.small[1]);
      return can.length ? shuffle(m, can)[0] : null;
    });
    for (const b of m.bounties) Object.assign(b, { once: b.pay, pay: b.pay * times });
  }

  // The king locks an answer. No answer: the game picks a common one.
  function hide(m, k, list, answer = null) {
    if (answer === null) {
      const legal = list.flatMap((x, i) => (problem(m, k, list, i) ? [] : [i]));
      const common = legal.filter((i) => list[i][1] === 0), from = common.length ? common : legal;
      answer = from[Math.floor(roll(m) * from.length)];
    }
    if (problem(m, k, list, answer)) throw new Error("that answer " + problem(m, k, list, answer));
    k.answer = answer;
  }
  // With one king: once hidden, the king plants a trap word. With two: each guesses the other's answer instead.
  function trap(m, k, i) {
    if (m.kings.length > 1) throw new Error("two kings attack each other in place of a trap");
    if (i !== null && i === k.answer) throw new Error("that trap is your own answer");
    k.trap = i;
  }
  function raid(m, k, i) {
    if (m.kings.length < 2) throw new Error("no other king to attack");
    k.raid = i;
  }

  // Tall tale: once everyone has thrown one word, the king gives a clue, true or not; the crowd calls it and throws the rest.
  function clues(m, k, list) {
    const t = norm(list[k.answer][0]), n = size(t), other = shuffle(m, [...new Set(list.filter((x) => x[1] === 0).map((x) => norm(x[0])[0]))].filter((c) => /[a-z]/.test(c) && c !== t[0]).sort())[0];
    return shuffle(m, [{ kind: "start", x: t[0], real: true }, { kind: "start", x: other, real: false }, { kind: "size", x: n, real: true }, { kind: "size", x: Math.max(2, n + (n < 5 || roll(m) < 0.5 ? 2 : -2)), real: false }]);
  }

  // The king's pay for keeping their answer: the round, and the bounty they went for.
  // The double perk adds the bounty once more, so a gold rush with it pays four times, not six.
  const stake = (m, k, list) => m.bounties.reduce((n, b) => n + (fits(b, list, k.answer) ? b.pay + (k.perk === "double" ? b.once : 0) : 0), 0);

  // The damage one of p's words does, `crit` when it's the king's own answer. No armor and no bounty in it.
  const damage = (m, p, list, i, crit = false) => m.upgrades[p].reduce((n, u) => n + (UPGRADES[u.id].on(m, list, i, u.x, crit) ? UPGRADES[u.id].more : 0), N.word + (crit ? N.crit : 0));

  // Everyone's throws land. throws: [{ p, is: [places in the list], call: true, false or null }].
  // Returns one event a thrower in the order they throw: drawn, with whoever has the king's answer last. An event's `pts`,
  // the damage its words do, are its player's; its `kingPts` the king's. The throw that empties the health bar takes the crown.
  function land(m, list, throws) {
    const out = [], x = worth(m), found = new Set(), counts = m.kings.map(() => ({}));
    for (const s of throws) for (const i of s.is) { const c = counts[m.side[s.p]]; c[i] = (c[i] || 0) + 1; }
    for (const s of shuffle(m, throws)) {
      const k = target(m, s.p);
      if (isKing(m, s.p)) throw new Error("a king doesn't throw with the crowd");
      if (s.is.length > k.throws || new Set(s.is).size < s.is.length) throw new Error("too many throws, or the same word twice");
      const e = { p: s.p, king: k.p, pts: 0, kingPts: 0, callPts: 0, copies: 0 };
      e.words = s.is.map((i) => {
        const crit = i === k.answer, kind = i === k.trap ? "trap" : k.shield === s.p ? "shield" : crit ? "crit" : "word";
        const pts = kind === "trap" ? 0 : x * (Math.max(0, damage(m, s.p, list, i, kind === "crit") - (k.perk === "armor" ? N.armor : 0)) + (kind === "crit" ? stake(m, k, list) : 0));
        if (kind === "crit") found.add(k);
        if (kind === "trap") e.kingPts += N.trap * x;
        if (k.perk === "copy" && counts[k.side][i] > 1) e.copies += N.copy * x;
        return { i, kind, pts };
      });
      e.pts = e.words.reduce((n, w) => n + w.pts, 0);   // a shielded word still pays its player: only the king is spared
      if (k.clue && typeof s.call === "boolean") {
        e.call = s.call; e.right = s.call === k.clue.real;
        e.callPts = e.right ? N.call * x : 0; e.foolPts = e.right ? 0 : N.call * x;
      }
      out.push(e);
    }
    if (m.kings.length === 2) {
      const [a, b] = m.kings, right = [a.raid === b.answer, b.raid === a.answer];
      [[a, b], [b, a]].forEach(([k, foe], n) => {
        if (k.raid === null) return;
        const kind = right[n] ? (right[1 - n] ? "clash" : "crit") : "miss";   // both right: the blows cancel
        const pts = kind === "crit" ? x * (N.crit + stake(m, foe, list)) : 0;
        if (kind === "crit") found.add(foe);
        out.push({ p: k.p, king: foe.p, raid: true, pts, kingPts: 0, callPts: 0, copies: 0, words: [{ i: k.raid, kind, pts }] });
      });
    }
    for (const e of out) {   // quests pay points, not damage
      const id = e.raid ? null : m.quests[e.p];
      e.questPts = id && QUESTS[id].done(list, e.words.map((w) => w.i), throws.filter((s) => m.side[s.p] === m.side[e.p]).flatMap((s) => s.is)) ? N.quest * x : 0;
    }
    const last = (e) => e.words.some((w) => w.kind === "crit");
    out.sort((a, b) => last(a) - last(b));
    for (const e of out) {
      const k = m.kings.find((q) => q.p === e.king);
      for (const w of e.words) {
        if (w.kind === "word" || w.kind === "crit") k.health = Math.max(0, k.health - w.pts);
        w.left = k.health;
        if (!k.health && k.down === null) { k.down = e.p; w.last = true; }
      }
      if (!e.raid) k.dealt[e.p] = (k.dealt[e.p] || 0) + e.pts;
      m.score[e.p] += e.pts + e.callPts + e.questPts;
      m.score[k.p] += e.kingPts + e.copies + (e.foolPts || 0);
    }
    for (const k of m.kings) {
      k.kept = k.down === null ? by(N.stay, k.reign) * x : 0;
      k.won = found.has(k) ? 0 : stake(m, k, list) * x;
      k.found = found.has(k);
      m.score[k.p] += k.kept + k.won;
    }
    return out;
  }

  // Who threw it: nobody sees who throws. Then one word that only one player threw is held up, and everyone but its
  // thrower says who it was. guesses: { player: the player they name }. Returns null when there is no such word.
  function mask(m, k, events) {
    const mine = events.filter((e) => e.king === k.p && !e.raid), all = mine.flatMap((e) => e.words.map((w) => ({ i: w.i, p: e.p }))).filter((w) => w.i !== k.answer);
    const one = all.filter((w) => all.filter((o) => o.i === w.i).length === 1);
    return one.length ? shuffle(m, one)[0] : null;
  }
  function accuse(m, k, shown, guesses) {
    const out = [];
    for (const [p, who] of Object.entries(guesses).map(([a, b]) => [+a, b])) {
      if (p === shown.p || who === null) continue;
      const right = who === shown.p, pts = right ? N.accuse[p === k.p ? 1 : 0] : 0;
      m.score[p] += pts;
      out.push({ p, who, right, pts });
    }
    const safe = !out.some((e) => e.p === k.p && e.right);
    if (safe) m.score[shown.p] += N.suspect;
    return { out, safe };
  }

  // King strikes back: the crowd hides one answer each and the king throws. The king loses no health.
  const hunts = (m, k) => Math.min(N.hunt[1], Math.max(N.hunt[0], crowd(m, k.side).length));
  // hides: [{ p, i }], i null for nobody hiding; thrown: for each kingdom, the king's words.
  function strike(m, list, hides, thrown) {
    const out = [];
    for (const k of m.kings) {
      const words = thrown[k.side];
      if (words.length > hunts(m, k) || new Set(words).size < words.length) throw new Error("too many throws, or the same word twice");
      const mine = hides.filter((h) => m.side[h.p] === k.side && h.i !== null);
      for (const h of mine) {
        const extra = bounty(m, list, h.i), caught = words.includes(h.i);
        const e = { p: h.p, king: k.p, i: h.i, kind: caught ? "caught" : "safe", pts: caught ? 0 : N.safe + extra, kingPts: caught ? N.caught : 0 };
        m.score[e.p] += e.pts; m.score[k.p] += e.kingPts;
        out.push(e);
      }
    }
    return out;
  }

  // Who takes a fallen king's throne: whoever threw the last blow. When that was the other king, whoever in the fallen
  // king's crowd did the most damage this reign, then the lowest score.
  function heir(m, k) {
    const c = crowd(m, k.side), n = (p) => k.dealt[p] || 0;
    return c.includes(k.down) ? k.down : c.sort((a, b) => n(b) - n(a) || m.score[a] - m.score[b] || a - b)[0];
  }
  // Swaps the fallen kings. Curses, shields and perks end with the round; upgrades stay with their player.
  function endRound(m) {
    const out = [], next = [];
    for (const k of m.kings) {
      Object.assign(k, { curse: null, shield: null, lastPerk: k.perk, perk: null });
      if (k.health > 0) { k.reign++; next.push(k); continue; }
      const p = heir(m, k), own = k.down === p, pts = own ? N.throne * worth(m) : 0;
      m.score[p] += pts;
      out.push({ king: k.p, side: k.side, heir: p, own, pts });
      next.push(king(p, k.side));
    }
    m.kings = next;
    for (const k of next) if (!k.full) crown(m, k);
    return out;
  }
  const matchOver = (m) => m.round >= m.rounds;

  // --- the break ---
  // Curses and perks bind the round after the break. The king doesn't hide in a strike, so there is no perk before one.
  const quiet = (m) => m.twists[m.round + 1] === "strike";
  // The crowd curses its king before every round without a twist, but not a new king. In the other breaks each player picks
  // an upgrade.
  const cursing = (m, k) => k.reign > 0 && !m.twists[m.round + 1];
  function curses(m, k) {
    if (!cursing(m, k)) return [];
    return shuffle(m, CURSES).slice(0, N.cards).map((id) => (id === "letter" ? { id, letter: shuffle(m, BANNABLE)[0] } : { id }));
  }
  // `strict` are the ids of the short lists, days of the week and the like. That curse asks one next, and the question that was
  // next comes a round later, so a king's perk has to be taken first. votes are card numbers. Most votes wins; a tie, or no votes, is drawn.
  function vote(m, k, deck, votes, strict) {
    const n = deck.map((_, i) => votes.filter((v) => v === i).length), top = Math.max(...n);
    const best = deck.filter((_, i) => n[i] === top);
    k.curse = best[Math.floor(roll(m) * best.length)];
    if (has(k, "strict") && !strict.includes(m.topics[m.round])) m.topics.splice(m.round, 0, shuffle(m, strict.filter((t) => !m.topics.includes(t)))[0]);
    return k.curse;
  }
  // Three upgrades for one player, none they already have.
  function upgrades(m, p) {
    const can = shuffle(m, Object.keys(UPGRADES)).filter((id) => !m.upgrades[p].some((u) => u.id === id)).slice(0, N.cards);
    return can.map((id) => (id === "piece" ? { id, x: shuffle(m, PIECES)[0] } : { id }));
  }
  const upgrade = (m, p, u) => { m.upgrades[p].push(u); };
  // Three perks, never the last one again. With two kings, they take turns at being offered the question.
  function perks(m, k) {
    if (quiet(m)) return [];
    const can = PERKS.filter((id) => id !== k.lastPerk && (id !== "heal" || k.health < k.full) && (id !== "pick" || (m.kings.length < 2 || m.round % 2 === k.side)));
    return shuffle(m, can).slice(0, N.cards);
  }
  const questions = (m) => m.topics.slice(m.round, m.round + N.cards);   // what "pick" chooses from
  // `arg` is the player to shield against, or the question.
  function perk(m, k, id, arg) {
    if (id === "shield") {
      if (m.side[arg] !== k.side || isKing(m, arg)) throw new Error("shield against someone in your crowd");
      k.shield = arg;
    }
    if (id === "pick") {
      if (!questions(m).includes(arg)) throw new Error("not one of the next questions");
      const at = m.topics.indexOf(arg);
      [m.topics[m.round], m.topics[at]] = [m.topics[at], m.topics[m.round]];
    }
    if (id === "heal") k.health = Math.min(k.full, k.health + Math.round(k.full * N.heal));
    k.perk = id;
  }
  // The whisper perk: obscure answers the king may hide (any, in a short list with none), one that fits a bounty first where there is one.
  function whisper(m, k, list) {
    const from = shuffle(m, list.flatMap((x, i) => ((x[1] === 1 || list.every((y) => !y[1])) && !problem(m, k, list, i) ? [i] : [])));
    const greedy = from.find((i) => bounty(m, list, i));
    return [...new Set([...(greedy === undefined ? [] : [greedy]), ...from])].slice(0, N.ideas);
  }

  // What a curse tells the crowd once the king has hidden.
  const tells = (m, k, list) => (k.answer === null ? {} : has(k, "mouth") ? { size: size(list[k.answer][0]) } : has(k, "lips") ? { greedy: m.bounties.map((b) => fits(b, list, k.answer)) } : {});
  const rushed = (locked, players) => locked >= Math.ceil(players * N.lastFew[0]);
  const writeSecs = (k) => N.writeSecs * (k && has(k, "hurry") ? N.hurry : 1);

  return { N, TWISTS, PERKS, CURSES, UPGRADES, QUESTS, cursing, mask, accuse, damage, upgrades, upgrade, roll, shuffle, norm, size, find, fits, bounty, newMatch, isKing, crowd, target, has, worth, problem, startRound, hide, trap, raid, clues, stake, land, hunts, strike, endRound, matchOver, quiet, curses, vote, perks, questions, perk, whisper, tells, rushed, writeSecs };
})();
