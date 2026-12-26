// The scripted players of the Overthrown mock: how they think, hide, throw and vote. Guesses about real players, not data.
globalThis.OverthrownBots = (() => {
  const R = globalThis.Overthrown;
  // The kinds of player. know: the chance they know a common, uncommon or rare answer. ideas: how many come to mind before
  // time is up, half when hurried. blank: nothing comes to mind at all. slope: how much the best known come first. pick: the
  // word they would rather use: any the rules reward, the obvious one, the obscure one, or no thought given. seek: the chance
  // they find an answer for a bounty or a hint when they look for one. wait: the chance they save a word for the last hint. read: the chance they feel what a king would hide, if they know it.
  const STYLES = {
    casual: { know: [0.8, 0.2, 0.01], ideas: [3, 8], blank: 0.05, slope: 1.5, pick: "smart", seek: 0.6, wait: 0.35, read: 0 },
    beginner: { know: [0.5, 0.02, 0], ideas: [1, 3], blank: 0.25, slope: 1.5, pick: "obvious", seek: 0.2, wait: 0.2, read: 0 },
    expert: { know: [0.98, 0.8, 0.3], ideas: [6, 12], blank: 0, slope: 0.7, pick: "obscure", seek: 0.9, wait: 0.4, read: 0 },
    random: { know: [0.8, 0.2, 0.01], ideas: [3, 8], blank: 0.05, slope: 0.7, pick: "any", seek: 0, wait: 0.33, read: 0 },
    reader: { know: [0.8, 0.2, 0.01], ideas: [3, 8], blank: 0.05, slope: 1.5, pick: "smart", seek: 0.8, wait: 0.5, read: 0.35 },
    misreader: { know: [0.8, 0.2, 0.01], ideas: [3, 8], blank: 0.05, slope: 1.5, pick: "smart", seek: 0.6, wait: 0.35, read: -1 }   // -1: also misses every hint
  };

  // What each player knows of a list, best known answers first.
  const know = (m, list, s = STYLES.casual) => list.flatMap(([, tier], i) => (R.roll(m) < s.know[tier] ? [i] : []));
  // Better known answers come to mind first: two bots saying the first thing they think of agree about 1 time in 10, as
  // real people did with a host in the October survey (docs/milestones/M02-2g-survey.md: 10 of 110).
  const pull = (i, slope) => 1 / (i + 2) ** slope;
  function think(m, from, s) {
    if (!from.length) return null;
    let x = R.roll(m) * from.reduce((n, i) => n + pull(i, s.slope), 0);
    for (const i of from) if ((x -= pull(i, s.slope)) <= 0) return i;
    return from[from.length - 1];
  }
  // The few answers a player comes up with in the time: some at random, some from looking at a bounty or a hint.
  function ideas(m, known, s, look = [], share = 1) {
    if (R.roll(m) < s.blank) return [];
    const n = Math.ceil((s.ideas[0] + R.roll(m) * (s.ideas[1] - s.ideas[0])) * share), out = new Set();
    for (let i = 0; i < n; i++) out.add(think(m, known, s));
    for (const fit of look) if (R.roll(m) < s.seek) out.add(think(m, known.filter(fit), s));
    out.delete(null);
    return [...out];
  }
  const bounties = (m, list) => m.bounties.map((b) => (i) => R.fits(b, list, i));
  const odd = (list) => list.reduce((a, b) => (a === null || b > a ? b : a), null);   // the most obscure

  // Greedy about half the time, for whichever bounty came to mind; otherwise the most obscure idea. A beginner hides the
  // first thing they think of, and a random player any of them.
  function hide(m, k, list, known, s = STYLES.casual) {
    const open = k && (k.must || k.banned.length) ? known.filter((i) => !R.problem(m, k, list, i)) : known;   // a cursed king only thinks of what they may say, and takes longer to
    const can = ideas(m, open, s, bounties(m, list), k && R.has(k, "hurry") ? 0.5 : 1).filter((i) => !k || !R.problem(m, k, list, i));
    if (s.pick === "obvious") return can[0] ?? null;
    if (s.pick === "any") return can[Math.floor(R.roll(m) * can.length)] ?? null;
    const greedy = can.filter((i) => R.bounty(m, list, i));
    return odd(greedy.length && R.roll(m) < 0.5 ? greedy : can);
  }
  // When player p throws each of their words: how many hints are out by then. Some wait for the last one, some don't.
  const plan = (m, n, s = STYLES.casual) => Array.from({ length: n }, () => (R.roll(m) < s.wait ? R.stages(m) : Math.floor(R.roll(m) * (R.stages(m) + 1)))).sort((a, b) => a - b);
  // A word from player p for each time in `at`, all different: what the hints out by then say first, then the bounties and p's
  // upgrades. `clues` are the ones p believes in a tall tale. A player can run out of ideas, so fewer words come back.
  function guess(m, p, list, known, at, clues = [], s = STYLES.casual) {
    const id = m.quests[p], quest = (i) => Boolean(id) && R.QUESTS[id].done(list, [i], []), share = R.writeSecs(m) / R.N.writeSecs;
    const open = known.filter((i) => m.kings.some((k) => !R.problem(m, k, list, i)));
    const from = ideas(m, open, s, [...bounties(m, list), (i) => R.damage(m, p, list, i) > R.N.word, quest], share), out = { is: [], at: [] };   // thought of while the king hides
    const felt = m.kings.flatMap((k) => (known.includes(k.answer) && R.roll(m) < s.read ? [k.answer] : []));
    from.push(...felt.filter((i) => !from.includes(i)));
    if (!from.length) return out;
    const told = clues.map((c) => (i) => (c.kind === "start" ? R.norm(list[i][0])[0] === c.x : R.size(list[i][0]) === c.x));
    for (const k of m.kings) { const t = R.tells(m, k, list); if (t.greedy) told.push((i) => m.bounties.every((b, j) => R.fits(b, list, i) === t.greedy[j])); }
    let last = -1;
    for (const n of at) {
      const shapes = m.kings.map((k) => R.seen(k, list, n)).filter(Boolean), hints = s.read < 0 ? [] : [...told, ...shapes.map((x) => (i) => R.matches(x, list[i][0]))];
      if (n !== last) for (const f of hints) if (R.roll(m) < s.seek * share) { const i = think(m, open.filter((x) => f(x) && !out.is.includes(x)), s); if (i !== null && !from.includes(i)) from.push(i); }   // a look at each new hint
      last = n;
      const left = from.filter((i) => !out.is.includes(i)), suits = (i) => hints.filter((f) => f(i)).length;
      if (!left.length) break;
      const rank = (i) => (felt.includes(i) ? 99 : 0) + (s.pick === "obscure" && list[i][1] ? 4 : 0) + suits(i) * 4 + (R.bounty(m, list, i) ? 1 : 0) + R.damage(m, p, list, i) / 2 + (quest(i) ? 1 : 0) + R.roll(m) * 2;
      const easy = s.pick === "obvious" || s.pick === "any";   // they only sometimes check their word against the hints
      const i = easy ? (R.roll(m) < 0.5 && left.find(suits)) || left[0] : left.map((x) => [x, rank(x)]).sort((x, y) => y[1] - x[1])[0][0];
      out.is.push(i); out.at.push(n);
    }
    return out;
  }
  // The letter a king gives next: the better of two they think of, by how many common answers it still leaves.
  function letter(m, k, list) {
    const can = R.shuffle(m, R.hidden(k, list)).slice(0, 2), t = [...R.norm(list[k.answer][0])], now = R.seen(k, list);
    if (!now) return null;
    const left = (at) => { const x = [...now]; x[at] = t[at]; return list.filter((w) => !w[1] && R.matches(x.join(""), w[0])).length; };
    return can.sort((a, b) => left(b) - left(a))[0] ?? null;
  }
  const hints = (m, list) => { for (const k of m.kings) while (R.hint(m, k, list, letter(m, k, list))); };   // all of them, for a match with no person in it
  const wheel = (m) => 1 + Math.floor(R.roll(m) * R.N.wheel);
  const trap = (m) => Math.floor(R.roll(m) * m.bounties.length);
  const bid = (m) => Number(R.roll(m) < 0.5);
  const dare = (m, k) => !k.dared && R.roll(m) < 0.35;   // whether to go double or nothing
  const vote = (m, deck) => Math.floor(R.roll(m) * deck.length);
  // Any perk; a shield goes up against whoever has hurt this king most, then the leader.
  function perk(m, k, deck) {
    const id = deck[Math.floor(R.roll(m) * deck.length)];
    const arg = id === "shield" ? R.crowd(m).sort((a, b) => (k.dealt[b] || 0) - (k.dealt[a] || 0) || m.score[b] - m.score[a] || a - b)[0] : id === "pick" ? R.questions(m)[Math.floor(R.roll(m) * R.questions(m).length)] : id === "bet" ? R.roll(m) < 0.5 : undefined;
    return [id, arg];
  }
  const clue = (m, clues) => clues[Math.floor(R.roll(m) * clues.length)];
  // Who threw the word held up: usually someone whose upgrades it fits.
  function accuse(m, p, list, shown) {
    const who = shown.suspects.filter((q) => q !== p), w = who.map((q) => R.damage(m, q, list, shown.i));
    let x = R.roll(m) * w.reduce((a, b) => a + b, 0);
    return who.find((_, j) => (x -= w[j]) <= 0) ?? who[who.length - 1];
  }
  const call = (m) => R.roll(m) < 0.5;
  const hunt = (m, k, list, known, s = STYLES.casual) => { const out = new Set(); for (let i = 0; i < 40 && out.size < R.hunts(m); i++) out.add(think(m, R.roll(m) < s.seek ? known.filter((x) => R.bounty(m, list, x)) : known, s)); out.delete(null); return [...out]; };
  return { STYLES, wheel, know, hide, plan, guess, letter, hints, trap, bid, dare, vote, perk, clue, call, accuse, hunt };
})();
