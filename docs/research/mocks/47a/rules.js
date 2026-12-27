// Overthrown (working name), M47: the rules, with no page in them. The page, bots.js and rules.test.mjs load this file.
// A match is plain JSON, its random state included, so the same seed and the same moves always give the same match.
globalThis.Overthrown = (() => {
  const N = {
    show: 50,                 // the page shows every point, damage and health times this; the rules count in small numbers
    players: [3, 16],
    twoKingsFrom: 9,          // players; from here there are two kings, and every word hits both, but for a new king beside an older one: only a player's first word and a right guess reach that one
    rounds: 8,                // the lobby's default
    health: 12,               // a king's, for each player in the crowd
    second: 0.5,              // of that for the second king of a match, so the two don't fall together every time
    wheel: 100,               // spin for the crown: the numbers around the wheel, the last one next to the first
    throws: [1, 2, 3],        // words each player throws in a king's 1st, 2nd and later rounds; the longest-standing king counts
    word: 1,                  // a word's damage before upgrades. Damage is also the thrower's points
    crit: [6, 5, 4, 3, 2],    // more for the king's own answer, by the hints about it that were out when it was thrown; the king's bounty on top if they went for one
    hints: [0, 1, 2, 3],      // hints about a king's answer while the crowd throws, in the king's 1st, 2nd, 3rd and later rounds: its blanks, then a letter each time
    stay: [4, 5, 6, 7],       // a king's pay for still standing after their 1st, 2nd, 3rd and later rounds
    few: { 3: 2 },            // on top of that in a room of three, where fewer words pay the king and starting on the throne was a handicap
    throne: 2,                // for taking it by guessing the king's answer
    slayer: 10, bottom: 0.25, // on top, the same in the last round, for a player at the bottom; and that share of all players, rounded down but at least one, is the bottom
    finale: 10,               // for wearing a crown when the match ends
    trap: [1, 3],             // the king's pay for each word caught by the trap on a bounty, and the most in a round; the word still lands
    small: [1, 12, 40],       // the easy bounty: its pay, and the fewest and most common answers that fit it
    big: [2, 4, 11],          // the narrow one, the same
    rush: 3, last: 2,         // a gold rush triples the bounties; the last round doubles every point
    auction: 2,               // bounty auction: what the bounty with the most votes is multiplied by
    call: 2,                  // tall tale: for calling the king's clue right, and the king's pay for each wrong call
    fooled: 8,                // the most a king makes from wrong calls
    quest: 3, questsFrom: 3,  // for doing your own quest, hit or miss; and the first round with quests, so a new player meets one thing at a time
    accuse: [2, 4], suspect: 3,   // who threw it: a right guess pays a player and a king; the thrower, if no king is right
    lineup: 6,                // and how many players the thrower hides among
    hunt: [3, 5],             // king strikes back: the king throws one word for each player hiding, within these; two kings throw as many each
    safe: 2, caught: 2,       // in that round: for staying hidden, plus the bounty; and the king's pay for each one found
    armor: 1, heal: 0.25,     // perks: off every word's damage; the share of full health a king gets back
    leech: 2,                 // and the health a caught word gives back, once every word has landed
    under: [10, 5],           // underdogs: every word does 1 more damage for each this many points its player is behind the leader, and the most
    copy: [1, 2],             // every king's pay for each word that more than one player threw, and the most in a round
    bet: 4, alike: [2, 3, 4], // the bet perk: its pay, and how many players on one word it is about, in a crowd of up to 5, up to 10, and more
    letters: [3, 1, 5],       // a letter ban: its letters, how many it gains each round the king survives, and the most
    must: [4, 10],            // the fewest and most common answers that have the letters a king must use
    room: 5,                  // answers a king can always choose from, however many curses
    masksFrom: 5,             // players; with fewer, who threw it is too easy to tell
    ideas: 3,                 // obscure answers the whisper perk suggests
    cards: 3,                 // curses, perks or upgrades to pick from
    typoFrom: 4,              // letters a typed answer needs before one typo is forgiven
    spinSecs: 20, hideSecs: 20, clueSecs: 10, writeSecs: 40, accuseSecs: 25, breakSecs: 25, readSecs: 15, bidSecs: 15, boardSecs: 30, hurry: 0.5,
    lastFew: [0.75, 15]       // once this share of players has locked in, the rest get at most this many seconds
  };
  const TWISTS = ["strike", "tale", "gold", "masks", "auction"], PERKS = ["shield", "whisper", "pick", "double", "bet", "armor", "heal", "steel", "leech", "clock"], CURSES = ["letter", "must", "hurry", "mouth", "lips", "ammo", "strict"];
  // What a player can add to their own throws for the rest of the match: when it counts, and the damage it adds.
  const UPGRADES = {
    common: { more: 1, on: (m, list, i) => list[i][1] === 0 },
    deep: { more: 2, on: (m, list, i) => list[i][1] > 0 },
    piece: { more: 3, on: (m, list, i, x) => norm(list[i][0]).includes(x) },   // x is a few letters in a row
    words: { more: 1, on: (m, list, i) => norm(list[i][0]).includes(" ") },
    long: { more: 1, on: (m, list, i) => size(list[i][0]) >= 10 },
    greedy: { more: 1, on: (m, list, i) => bounty(m, list, i) > 0 },
    sharp: { more: 5, crit: true, on: (m, list, i, x, crit) => crit }
  };
  // One player's own goal for a round, secret, on top of the damage. `all` is every word thrown.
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
    long: (t, x) => t.replace(/ /g, "").length >= x,
    parity: (t, x) => t.replace(/ /g, "").length % 2 === x,   // 1 for odd
    rare: (t, x, tier) => tier > 0   // uncommon or rare
  };
  const fits = (b, list, i) => FITS[b.kind](norm(list[i][0]), b.x, list[i][1]);
  const bounty = (m, list, i) => m.bounties.reduce((n, b) => n + (fits(b, list, i) ? b.pay : 0), 0);

  const king = (p, seat) => ({ p, seat, health: 0, full: 0, reign: 0, curses: [], banned: [], must: null, perk: null, bet: null, lastPerk: null, shield: null, dared: false, dealt: {} });
  const thrones = (players) => (players >= N.twoKingsFrom ? 2 : 1);
  const crown = (m, k, share = 1) => { k.full = N.health * crowd(m).length; k.health = Math.round(k.full * share); };
  function enthrone(m, players) {   // the first kings, the best placed first
    m.kings = players.map(king);
    m.kings.forEach((k, i) => crown(m, k, i ? N.second : 1));
  }
  // `kings` names the first kings. Without it the match has none until spin().
  function newMatch({ players, seed, rounds = N.rounds, topics, kings = [] }) {
    if (players < N.players[0] || players > N.players[1]) throw new Error("Overthrown takes 3 to 16 players");
    const m = { r: seed >>> 0, rounds, round: 0, score: Array(players).fill(0), kings: [], topics: [], twists: {}, under: Array(players).fill(0), upgrades: Array.from({ length: players }, () => []) };
    m.topics = shuffle(m, topics);
    if (m.topics.length < rounds) throw new Error("a match needs a question for every round");
    const deck = shuffle(m, TWISTS.filter((id) => id !== "masks" || players >= N.masksFrom));   // every second round has a twist, and the last is the last stand
    for (let n = 2; n < rounds; n += 2) m.twists[n] = deck[(n / 2 - 1) % deck.length];
    m.twists[rounds] = "last";
    if (kings.length) enthrone(m, kings);
    return m;
  }
  // Spin for the crown: everyone picks a number, one is drawn, and whoever is closest is king. The numbers go around a wheel,
  // so 1 is next to 100 and no number is a better pick than another. Two kings: the two closest. Ties are drawn.
  function spin(m, picks) {
    const at = 1 + Math.floor(roll(m) * N.wheel), far = (p) => { const d = Math.abs(picks[p] - at); return Math.min(d, N.wheel - d); };
    const order = shuffle(m, picks.map((_, p) => p)).sort((a, b) => far(a) - far(b));
    enthrone(m, order.slice(0, thrones(picks.length)));
    return { at, order, far: picks.map((_, p) => far(p)) };
  }

  const isKing = (m, p) => m.kings.some((k) => k.p === p);
  const crowd = (m) => m.score.flatMap((_, p) => (isKing(m, p) ? [] : [p]));
  const has = (k, id) => k.curses.some((c) => c.id === id);
  const worth = (m) => (m.twist === "last" ? N.last : 1);   // the last round pays double

  // Why the king can't hide an answer, or null. A gold rush king has to go for a bounty.
  function problem(m, k, list, i) {
    const t = norm(list[i][0]), bad = k.banned.find((c) => t.includes(c));
    if (bad) return "has the letter " + bad.toUpperCase();
    if (k.must && !t.includes(k.must)) return "doesn't have " + k.must.toUpperCase() + " in it";
    if (m.twist === "gold" && !bounty(m, list, i)) return "doesn't fit a bounty";
    return null;
  }

  // The further behind the leader at the start of a round, the harder a player's words hit. A king doesn't throw with the crowd.
  const underdogs = (m) => m.score.map((n, p) => (isKing(m, p) ? 0 : Math.min(N.under[1], Math.floor((Math.max(...m.score) - n) / N.under[0]))));
  // The players at the bottom when a round starts, ties included. Nobody is while they share the lead.
  function lowest(m) {
    const all = crowd(m).sort((a, b) => m.score[a] - m.score[b]), cut = m.score[all[Math.max(1, Math.floor(m.score.length * N.bottom)) - 1]];
    return all.filter((p) => m.score[p] <= cut && m.score[p] < Math.max(...m.score));
  }
  // What a king's letter curses mean for this question. Letters are left out, the newest first, until there is room to hide.
  // A short list has no room for them at all.
  function bind(m, k, list) {
    k.banned = m.strict ? [] : k.curses.flatMap((c) => c.letters || []);
    k.must = null;
    const open = () => list.flatMap((x, i) => (x[1] === 0 && !problem(m, k, list, i) ? [norm(x[0])] : []));
    while (k.banned.length && open().length < N.room) k.banned.pop();
    if (!has(k, "must") || m.strict) return;
    const combo = () => {
      const n = new Map();
      for (const t of open()) for (const x of new Set([...t.matchAll(/(?=([a-z]{2}))/g)].map((y) => y[1]))) n.set(x, (n.get(x) || 0) + 1);
      const good = [...n].filter(([, c]) => c >= N.must[0] && c <= N.must[1]).map(([x]) => x).sort();
      return good.length ? shuffle(m, good)[0] : null;
    };
    while (!(k.must = combo()) && k.banned.length) k.banned.pop();   // a combo curse always shows, so letters make way for it
  }
  // Two bounties a question, an easy one and a narrow one, counted on the common answers some king could hide.
  function deal(m, list) {
    const open = list.flatMap(([name, tier], i) => (tier === 0 && m.kings.some((k) => !problem(m, k, list, i)) ? [norm(name)] : []));
    const letters = [...new Set(open.map((t) => t[0]))].filter((c) => /[a-z]/.test(c)).sort();
    const all = [...letters.map((x) => ({ kind: "start", x })), { kind: "words", x: 2 }, { kind: "words", x: 1 }, { kind: "double" }, { kind: "short", x: 5 }, { kind: "long", x: 11 }, { kind: "parity", x: 0 }, { kind: "parity", x: 1 }]
      .map((b) => ({ b, n: open.filter((t) => FITS[b.kind](t, b.x)).length })).filter((c) => c.n && c.n < open.length);
    if (list.some((x) => x[1])) all.push({ b: { kind: "rare" }, n: N.small[1] });   // no common answer fits it, so it only ever counts as an easy one
    return [N.small, N.big].reduce((out, [pay, low, high]) => {
      const other = all.filter((c) => !out.some((o) => o.kind === c.b.kind)), left = other.length ? other : all.filter((c) => !out.some((o) => o.x === c.b.x)), off = (c) => Math.max(low - c.n, c.n - high, 0);
      const near = Math.min(...left.map(off));   // none in range: the nearest to it
      const best = left.filter((c) => off(c) === near), kind = shuffle(m, [...new Set(best.map((c) => c.b.kind))])[0];   // the kind first, or it would nearly always be a first letter
      const { b } = shuffle(m, best.filter((c) => c.b.kind === kind))[0];
      return [...out, { ...b, pay }];
    }, []);
  }
  function startRound(m, lists) {
    m.round++;
    m.topic = m.topics[m.round - 1];
    m.twist = m.twists[m.round] || null;
    m.strict = lists[m.topic].every((x) => !x[1]);   // a short list, such as the days of the week: one word each, or the crowd would name them all
    m.throws = m.strict ? 1 : Math.max(...m.kings.map((k) => by(N.throws, k.reign))) + (m.kings.some((k) => has(k, "ammo")) ? 1 : 0);
    for (const k of m.kings) Object.assign(k, { answer: null, trap: null, clue: null, dare: false, guessers: [], hinted: 0, letters: [] });
    m.under = underdogs(m);
    m.low = lowest(m);
    m.from = m.score.slice();   // who is next in line for a crown goes by these, so a better throw never costs anyone the crown
    m.bounties = [];
    const twist = m.twist;
    m.twist = null;   // a gold rush king has no bounties to fit until they are dealt
    for (const k of m.kings) bind(m, k, lists[m.topic]);
    m.bounties = deal(m, lists[m.topic]);
    m.twist = twist;
    for (const k of m.kings) while ((k.must || k.banned.length) && lists[m.topic].filter((_, i) => !problem(m, k, lists[m.topic], i)).length < N.room) { if (k.must) k.must = null; else k.banned.pop(); }
    const times = m.twist === "gold" ? N.rush : 1;
    m.quests = m.score.map((_, p) => {
      if (isKing(m, p) || m.twist === "strike" || m.round < N.questsFrom) return null;
      const can = Object.keys(QUESTS).filter((id) => QUESTS[id].needs <= m.throws && lists[m.topic].filter((_, i) => QUESTS[id].needs > 1 || id === "twin" || QUESTS[id].done(lists[m.topic], [i], [])).length >= N.small[1]);
      return can.length ? shuffle(m, can)[0] : null;
    });
    for (const b of m.bounties) Object.assign(b, { once: b.pay, pay: b.pay * times });
  }

  // Bounty auction: everyone votes for a bounty before anyone hides. votes: 0 or 1 each. A tie, or no votes, is drawn.
  function auction(m, votes) {
    const n = m.bounties.map((_, i) => votes.filter((v) => v === i).length), won = n[0] === n[1] ? Math.floor(roll(m) * 2) : Number(n[1] > n[0]);
    m.bounties[won].pay *= N.auction;
    return won;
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

  // Hints: the king hides first. Then, while the crowd throws, everyone gets hints about the answer: its blanks, then one more
  // letter in its place each time, which the king picks. A guess pays less the more hints were out. None about a new king, on a short list,
  // where the blanks alone would give it away, or in a tall tale, where the king's clue takes their place.
  // With the list it counts only the hints that tell something: a short answer has no more letters to give, and an empty hint would only make a guess pay less.
  const hints = (m, k, list = null) => { const n = m.strict || m.twist === "tale" ? 0 : by(N.hints, k.reign) + (has(k, "mouth") ? 1 : 0); return list ? Math.min(n, size(list[k.answer][0])) : n; };
  const stages = (m) => Math.max(...m.kings.map((k) => hints(m, k)));   // two kings: their hints come together, and one may have more
  const hidden = (k, list) => { const all = [...norm(list[k.answer][0])].flatMap((c, i) => (c !== " " && !k.letters.includes(i) ? [i] : [])); return all.length > 1 ? all : []; };   // the letters a king can still give; never the last one
  function hint(m, k, list, at = null) {   // `at` is the letter's place in the answer; none picked is drawn
    if (k.hinted >= hints(m, k, list)) return false;
    const open = hidden(k, list);
    if (k.hinted++) k.letters.push(open.includes(at) ? at : open[Math.floor(roll(m) * open.length)]);
    return true;
  }
  // The answer as the crowd sees it after n hints, "_a__ ___", or null before the first.
  const seen = (k, list, n = k.hinted) => (n < 1 || !k.hinted ? null : [...norm(list[k.answer][0])].map((c, i) => (c === " " || k.letters.slice(0, n - 1).includes(i) ? c : "_")).join(""));
  const matches = (shape, name) => { const t = norm(name); return t.length === shape.length && [...shape].every((c, i) => (c === "_" ? t[i] !== " " : c === t[i])); };
  // Nobody runs dry: for each word a player is short when time is up, a common one is drawn and thrown for them.
  function fill(m, list, is, n) {
    const from = shuffle(m, list.flatMap((x, i) => (x[1] === 0 && !is.includes(i) ? [i] : [])));
    is.push(...from.slice(0, Math.max(0, n - is.length)));
  }
  // Once hidden, the king traps one of the two bounties, 0 or 1. Every word that fits it pays that king, but for the king's
  // own answer. It still does its damage, unless the king has the steel perk, or it heals them with the leech perk.
  const trap = (m, k, b = null) => { k.trap = b ?? Math.floor(roll(m) * m.bounties.length); };
  const trapped = (m, k, list, i) => k.trap !== null && i !== k.answer && fits(m.bounties[k.trap], list, i);

  // Double or nothing, once a reign and before any word lands: if nobody guesses the king's answer, everything the
  // throws pay them doubles. If anyone does, the throws pay them nothing. Naming who threw a word and the last crown are apart.
  function dare(m, k) {
    if (k.dared) throw new Error("double or nothing is once a reign");
    k.dare = k.dared = true;
  }

  // Tall tale: once hidden, the king gives a clue, true or not, in place of hints; the crowd calls it and throws. Two kings: two clues, two calls.
  function clues(m, k, list) {
    const t = norm(list[k.answer][0]), n = size(t), other = shuffle(m, [...new Set(list.filter((x) => x[1] === 0).map((x) => norm(x[0])[0]))].filter((c) => /[a-z]/.test(c) && c !== t[0]).sort())[0];
    return shuffle(m, [{ kind: "start", x: t[0], real: true }, { kind: "start", x: other, real: false }, { kind: "size", x: n, real: true }, { kind: "size", x: Math.max(2, n + (n < 5 || roll(m) < 0.5 ? 2 : -2)), real: false }]);
  }

  // The king's pay for keeping their answer: the round, and the bounty they went for.
  // The double perk adds the bounty once more, so a gold rush with it pays four times, not six.
  const stake = (m, k, list) => m.bounties.reduce((n, b) => n + (fits(b, list, k.answer) ? b.pay + (k.perk === "double" ? b.once : 0) : 0), 0);

  // The damage one of p's words does if nothing stops it: a bounty pays the crowd what it pays the king. `crit` is for the
  // king's own answer: what guessing it adds, and its bounty is the king's stake instead. No armor in it. Of a player's upgrades only
  // the best one counts, so a stack of them on a wrong word doesn't beat a right guess.
  const boost = (m, p, list, i, crit = false) => m.upgrades[p].reduce((best, u) => (UPGRADES[u.id].on(m, list, i, u.x, crit) && UPGRADES[u.id].more > (best ? UPGRADES[best.id].more : 0) ? u : best), null);
  const damage = (m, p, list, i, crit = 0) => { const u = boost(m, p, list, i, crit > 0); return N.word + m.under[p] + (crit || bounty(m, list, i)) + (u ? UPGRADES[u.id].more : 0); };
  // A new king beside an older one: the crowd has extra words because of the other king, so only a player's first word reaches them.
  const fresh = (m, k) => k.reign === 0 && m.kings.some((q) => q.reign > 0);

  // What flies at the king, in order: one volley a word, thrown together by everyone who wrote it. The hardest hits come later,
  // and a king's answer last. [{ i, by: [{ p, w: their word from land }], pts: all of them together, crit }]
  function volleys(events) {
    const out = [];
    for (const e of events) for (const w of e.words) {
      let v = out.find((x) => x.i === w.i);
      if (!v) out.push(v = { i: w.i, by: [], pts: 0, crit: false });
      v.by.push({ p: e.p, w }); v.pts += w.pts; v.crit ||= w.kind === "crit";
    }
    return out.sort((a, b) => a.crit - b.crit || a.pts - b.pts || a.i - b.i);
  }

  const stays = (m, reign) => by(N.stay, reign) + (N.few[m.score.length] || 0);   // a king's pay for a round they get through
  // Everyone's throws land, and every word hits every king. throws: [{ p, is: [places in the list], at: [how many
  // hints were out for each word; all of them if not given], calls: [a call for each
  // king: true, false or null] }]. Returns one event a thrower; volleys has the order the words
  // land in. A word pays its player the most damage it is worth against one king, not both added up. Every word lands before
  // anyone falls, so their order never decides it. Who takes a fallen king's crown is up to endRound.
  // How a word meets each king, its `kind`: a plain word, the king's answer, snapped by a steel trap, stopped by a shield, or
  // `past` when it doesn't reach a new king. A shield stops only the damage: `guess` still says whether it was the answer.
  const alike = (m) => { const n = crowd(m).length; return N.alike[n <= 5 ? 0 : n <= 10 ? 1 : 2]; };
  function land(m, list, throws) {
    const x = worth(m), thrown = throws.flatMap((s) => s.is), out = [];
    for (const k of m.kings) Object.assign(k, { found: false, guessers: [], darePts: 0, lostPts: 0, trapPts: 0, copyPts: 0, foolPts: 0, drank: 0 });
    for (const s of shuffle(m, throws)) {
      if (isKing(m, s.p)) throw new Error("a king doesn't throw with the crowd");
      if (s.is.length > m.throws || new Set(s.is).size < s.is.length) throw new Error("too many throws, or the same word twice");
      const words = s.is.map((i, n) => {
        const hits = m.kings.map((k) => {
          const guess = i === k.answer, past = n > 0 && !guess && fresh(m, k), caught = !past && trapped(m, k, list, i), kind = past ? "past" : caught && k.perk === "steel" ? "trap" : k.shield === s.p ? "shield" : guess ? "crit" : "word";
          const pts = kind === "trap" || past ? 0 : x * (Math.max(0, damage(m, s.p, list, i, guess ? by(N.crit, Math.min(s.at?.[n] ?? k.hinted, k.hinted)) : 0) - (k.perk === "armor" ? N.armor : 0)) + (guess ? stake(m, k, list) : 0));
          if (guess) { k.found = true; k.guessers.push(s.p); }
          return { kind, pts, caught, guess };
        });
        return { i, kind: hits.some((h) => h.guess) ? "crit" : ["trap", "shield", "word"].find((id) => hits.some((h) => h.kind === id)), hits, pts: Math.max(...hits.map((h) => h.pts)) };   // a shielded word still pays its player: only the king is spared
      });
      const calls = m.kings.map((k, j) => (k.clue && typeof s.calls?.[j] === "boolean" ? s.calls[j] === k.clue.real : null));   // right, wrong or none
      const id = m.quests[s.p];
      out.push({
        p: s.p, words, calls, pts: words.reduce((n, w) => n + w.pts, 0), callPts: calls.filter((c) => c).length * N.call * x,
        questPts: id && QUESTS[id].done(list, s.is, thrown) ? N.quest * x : 0   // points, not damage
      });
    }
    const order = volleys(out).flatMap((v) => v.by);
    for (const { p, w } of order) {
      m.kings.forEach((k, j) => {
        const h = w.hits[j];
        if (h.caught) k.trapPts = Math.min(N.trap[1] * x, k.trapPts + N.trap[0] * x);
        if (h.caught && k.perk === "leech") k.drank += N.leech;
        if (h.kind === "word" || h.kind === "crit") k.health -= h.pts;
        h.left = Math.max(0, k.health);   // what the bar shows once this word has landed
        k.dealt[p] = (k.dealt[p] || 0) + h.pts;
      });
    }
    for (const e of out) m.score[e.p] += e.pts + e.callPts + e.questPts;
    for (const [j, k] of m.kings.entries()) {
      k.health = Math.max(0, Math.min(k.full, k.health + k.drank));
      const last = !k.health && order.map(({ w }) => w.hits[j]).find((h) => !h.left);
      if (last) last.last = true;   // the word that empties the bar for good
    }
    const matched = [...new Set(thrown)].filter((i) => thrown.indexOf(i) !== thrown.lastIndexOf(i)).length;
    for (const [j, k] of m.kings.entries()) {
      k.copyPts = x * Math.min(N.copy[1], N.copy[0] * matched);
      k.betPts = k.perk === "bet" && thrown.length && k.bet === thrown.some((i) => thrown.filter((o) => o === i).length >= alike(m)) ? N.bet * x : 0;
      k.foolPts = Math.min(out.filter((e) => e.calls[j] === false).length * N.call, N.fooled) * x;
      k.kept = k.health ? stays(m, k.reign) * x : 0;
      k.won = k.found ? 0 : stake(m, k, list) * x;
      const pay = k.kept + k.won + k.trapPts + k.copyPts + k.betPts + k.foolPts;
      if (k.dare && k.found) Object.assign(k, { lostPts: pay, kept: 0, won: 0, trapPts: 0, copyPts: 0, betPts: 0, foolPts: 0 });
      else { k.darePts = k.dare ? pay : 0; m.score[k.p] += pay + k.darePts; }
    }
    return out;
  }

  // Who threw it: nobody sees who throws. Then one word that only one player threw is held up with a few suspects, and everyone
  // but its thrower says who it was. Returns null when there is no such word. guesses: { player: the player they name }.
  function mask(m, events) {
    const all = events.flatMap((e) => e.words.map((w) => ({ i: w.i, p: e.p }))).filter((w) => !m.kings.some((k) => k.answer === w.i));
    const one = all.filter((w) => all.filter((o) => o.i === w.i).length === 1);
    if (!one.length) return null;
    const { i, p } = shuffle(m, one)[0];
    return { i, p, suspects: [p, ...shuffle(m, crowd(m).filter((q) => q !== p)).slice(0, N.lineup - 1)].sort((a, b) => a - b) };
  }
  function accuse(m, shown, guesses) {
    const out = [];
    for (const [p, who] of Object.entries(guesses).map(([a, b]) => [+a, b])) {
      if (p === shown.p || who === null) continue;
      const right = who === shown.p, pts = right ? N.accuse[isKing(m, p) ? 1 : 0] : 0;
      m.score[p] += pts;
      out.push({ p, who, right, pts });
    }
    const safe = !out.some((e) => isKing(m, e.p) && e.right);
    if (safe) m.score[shown.p] += N.suspect;
    return { out, safe };
  }

  // King strikes back: the crowd hides one answer each and every king throws at all of them. No king loses health.
  const hunts = (m) => Math.min(N.hunt[1], Math.max(N.hunt[0], crowd(m).length));
  // hides: [{ p, i }], i null for nobody hiding; thrown: each king's words. An event's `by` are the kings who found them, by seat.
  function strike(m, list, hides, thrown) {
    for (const words of thrown) if (words.length > hunts(m) || new Set(words).size < words.length) throw new Error("too many throws, or the same word twice");
    return hides.filter((h) => h.i !== null).map(({ p, i }) => {
      const by = m.kings.flatMap((k, j) => (thrown[j].includes(i) ? [j] : [])), pts = by.length ? 0 : N.safe + bounty(m, list, i);
      m.score[p] += pts;
      for (const j of by) m.score[m.kings[j].p] += N.caught;
      return { p, i, by, pts };
    });
  }

  // Who gets each fallen king's crown, by seat: whoever guessed that king's answer this round, or else whoever had the fewest
  // points when the round started. More than one guessed it: the one with the fewest. Nobody gets two, so a king someone guessed goes first.
  function heirs(m) {
    const out = {}, line = shuffle(m, crowd(m)).sort((a, b) => m.from[a] - m.from[b]);   // a tie is drawn
    for (const k of m.kings.filter((q) => !q.health).sort((a, b) => Boolean(b.guessers.length) - Boolean(a.guessers.length) || a.guessers.length - b.guessers.length)) {
      const free = line.filter((p) => !Object.values(out).some((h) => h.heir === p)), by = free.find((p) => k.guessers.includes(p));
      out[k.seat] = { heir: by ?? free[0], guessed: by !== undefined };
    }
    return out;
  }
  // Swaps the fallen kings. Shields and perks end with the round. Curses stay for as long as the king does, and a letter ban
  // grows; upgrades stay with their player.
  function endRound(m) {
    const out = [], next = heirs(m);
    m.kings = m.kings.map((k) => {
      Object.assign(k, { shield: null, bet: null, lastPerk: k.perk, perk: null });
      if (k.health > 0) { k.reign++; grow(m, k, N.letters[1]); return k; }
      const { heir, guessed } = next[k.seat], pts = guessed ? N.throne * worth(m) : 0, slayer = guessed && m.low.includes(heir) ? N.slayer : 0;
      m.score[heir] += pts + slayer;
      out.push({ king: k.p, seat: k.seat, heir, guessed, pts, slayer });
      return king(heir, k.seat);
    });
    for (const k of m.kings) if (!k.full) crown(m, k);
    if (matchOver(m)) for (const k of m.kings) m.score[k.p] += N.finale;
    return out;
  }
  // More letters for a king who has a letter ban, none twice.
  function grow(m, k, n) {
    const ban = k.curses.find((c) => c.id === "letter");
    if (ban) ban.letters.push(...shuffle(m, BANNABLE.filter((c) => !ban.letters.includes(c))).slice(0, Math.min(n, N.letters[2] - ban.letters.length)));
  }
  const matchOver = (m) => m.round >= m.rounds;

  // --- the break ---
  // Curses and perks bind the round after the break. The king doesn't hide in a strike, so there is no perk before one.
  const quiet = (m) => m.twists[m.round + 1] === "strike";
  // The crowd votes for one curse before every round without a twist. It binds every king but a new one, so with only new kings
  // there is none. In the other breaks each player picks an upgrade.
  const cursing = (m) => m.kings.some((k) => k.reign > 0) && !m.twists[m.round + 1];
  function curses(m) {
    if (!cursing(m)) return [];
    const held = m.kings.filter((k) => k.reign > 0), can = CURSES.filter((id) => id === "strict" || !held.some((k) => has(k, id)));   // nothing a king already has, so the winner binds them all
    return shuffle(m, can).slice(0, N.cards).map((id) => (id === "letter" ? { id, letters: shuffle(m, BANNABLE).slice(0, N.letters[0]) } : { id }));
  }
  // `strict` are the ids of the short lists, days of the week and the like. That curse asks one next, and the question that was
  // next comes a round later, so a king's perk has to be taken first. votes are card numbers. Most votes wins; a tie, or no votes, is drawn.
  function vote(m, deck, votes, strict) {
    const n = deck.map((_, i) => votes.filter((v) => v === i).length), top = Math.max(...n);
    const best = deck.filter((_, i) => n[i] === top), won = best[Math.floor(roll(m) * best.length)];
    for (const k of m.kings) if (k.reign > 0 && won.id !== "strict" && !has(k, won.id)) k.curses.push({ ...won, ...(won.letters && { letters: won.letters.slice() }) });
    if (won.id === "strict") m.topics.splice(m.round, 0, shuffle(m, strict.filter((t) => !m.topics.includes(t)))[0]);
    return won;
  }
  // Three upgrades for one player, none they already have.
  function upgrades(m, p) {
    const can = shuffle(m, Object.keys(UPGRADES)).filter((id) => !m.upgrades[p].some((u) => u.id === id)).slice(0, N.cards);
    return can.map((id) => (id === "piece" ? { id, x: shuffle(m, PIECES)[0] } : { id }));
  }
  const upgrade = (m, p, u) => { m.upgrades[p].push(u); };
  // Three perks, never the last one again. With two kings, they take turns at being offered the question.
  // `deck` is what the crowd votes on: a short list would come before the king's question, so with that card out nobody is offered it.
  function perks(m, k, deck = []) {
    if (quiet(m)) return [];
    const can = PERKS.filter((id) => id !== k.lastPerk && (id !== "heal" || k.health < k.full) && (id !== "pick" || !deck.some((c) => c.id === "strict") && (m.kings.length < 2 || m.round % 2 === k.seat)));
    return shuffle(m, can).slice(0, N.cards);
  }
  const questions = (m) => m.topics.slice(m.round, m.round + N.cards);   // what "pick" chooses from
  // `arg` is the player to shield against, the question, or whether enough of the crowd will throw the same word.
  function perk(m, k, id, arg) {
    if (id === "shield") {
      if (!crowd(m).includes(arg)) throw new Error("shield against someone in the crowd");
      k.shield = arg;
    }
    if (id === "pick") {
      if (!questions(m).includes(arg)) throw new Error("not one of the next questions");
      const at = m.topics.indexOf(arg);
      [m.topics[m.round], m.topics[at]] = [m.topics[at], m.topics[m.round]];
    }
    if (id === "bet") k.bet = Boolean(arg);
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
  const tells = (m, k, list) => (k.answer === null ? {} : { ...(has(k, "lips") && { greedy: m.bounties.map((b) => fits(b, list, k.answer)) }) });
  const rushed = (locked, players) => locked >= Math.ceil(players * N.lastFew[0]);
  const hideSecs = (m, k) => (N.hideSecs + (m.twist === "tale" ? N.clueSecs : 0)) * (has(k, "hurry") ? N.hurry : 1);
  const writeSecs = (m) => N.writeSecs * (m.kings.some((q) => q.perk === "clock") ? N.hurry : 1);

  return { N, TWISTS, PERKS, CURSES, UPGRADES, QUESTS, cursing, mask, accuse, volleys, damage, boost, fresh, stays, upgrades, upgrade, roll, shuffle, norm, size, find, fits, bounty, newMatch, thrones, spin, isKing, crowd, has, worth, problem, startRound, auction, dare, hide, fill, alike, trap, trapped, clues, stake, land, hunts, strike, endRound, matchOver, quiet, curses, vote, perks, questions, perk, whisper, tells, rushed, hideSecs, writeSecs, hints, stages, hidden, hint, seen, matches };
})();
