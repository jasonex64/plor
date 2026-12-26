// The scripted players of the Overthrown mock: how they think, hide, throw and vote. Guesses about real players, not data.
globalThis.OverthrownBots = (() => {
  const R = globalThis.Overthrown;
  const KNOW = [0.8, 0.2, 0.01];   // the chance a bot knows a common, uncommon or rare answer
  const IDEAS = [3, 8];            // how many answers come to mind before time is up; half when hurried
  const TRY = 0.6;                 // the chance a bot also finds an answer for a bounty when it looks for one
  const BLANK = 0.05;              // now and then nothing comes to mind at all

  // What each player knows of a list, best known answers first.
  const know = (m, list) => list.flatMap(([, tier], i) => (R.roll(m) < KNOW[tier] ? [i] : []));
  // Better known answers come to mind first: two bots saying the first thing they think of agree about 1 time in 10, as
  // real people did with a host in the October survey (docs/milestones/M02-2g-survey.md: 10 of 110).
  const pull = (i) => 1 / (i + 2) ** 1.5;
  function think(m, from) {
    if (!from.length) return null;
    let x = R.roll(m) * from.reduce((n, i) => n + pull(i), 0);
    for (const i of from) if ((x -= pull(i)) <= 0) return i;
    return from[from.length - 1];
  }
  // The few answers a player comes up with in the time: some at random, some from looking at a bounty or a hint.
  function ideas(m, list, known, look = [], share = 1) {
    if (R.roll(m) < BLANK) return [];
    const n = Math.ceil((IDEAS[0] + R.roll(m) * (IDEAS[1] - IDEAS[0])) * share), out = new Set();
    for (let i = 0; i < n; i++) out.add(think(m, known));
    for (const fit of look) if (R.roll(m) < TRY) out.add(think(m, known.filter(fit)));
    out.delete(null);
    return [...out];
  }
  const bounties = (m, list) => m.bounties.map((b) => (i) => R.fits(b, list, i));
  const odd = (list) => list.reduce((a, b) => (a === null || b > a ? b : a), null);   // the most obscure

  // Greedy about half the time, for whichever bounty came to mind; otherwise the most obscure idea.
  function hide(m, k, list, known) {
    const can = ideas(m, list, known, bounties(m, list), k && R.has(k, "hurry") ? 0.5 : 1).filter((i) => !k || !R.problem(m, k, list, i));
    const greedy = can.filter((i) => R.bounty(m, list, i));
    return odd(greedy.length && R.roll(m) < 0.5 ? greedy : can);
  }
  // `n` different words from player p: what the hints about any king say first, then the bounties and p's upgrades. `skip` are
  // already thrown, `clues` the ones p believes.
  function guess(m, p, list, known, n, skip = [], clues = []) {
    const hints = clues.map((c) => (i) => (c.kind === "start" ? R.norm(list[i][0])[0] === c.x : R.size(list[i][0]) === c.x));
    for (const k of m.kings) {
      const t = R.tells(m, k, list);
      if (t.size !== undefined) hints.push((i) => R.size(list[i][0]) === t.size);
      if (t.greedy) hints.push((i) => m.bounties.every((b, j) => R.fits(b, list, i) === t.greedy[j]));
    }
    const id = m.quests[p], quest = (i) => Boolean(id) && R.QUESTS[id].done(list, [i], []);
    const legal = (i) => !skip.includes(i) && m.kings.some((k) => !(R.has(k, "letter") && R.norm(list[i][0]).includes(k.curse.letter)));
    const from = ideas(m, list, known, [...bounties(m, list), ...hints, ...hints, (i) => R.damage(m, p, list, i) > R.N.word, quest]).filter(legal);
    const rank = (i) => hints.filter((f) => f(i)).length * 2 + (R.bounty(m, list, i) ? 1 : 0) + R.damage(m, p, list, i) / 2 + (quest(i) ? 1 : 0) + R.roll(m) * 2;
    return from.map((i) => [i, rank(i)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(([i]) => i);
  }
  const wheel = (m) => 1 + Math.floor(R.roll(m) * R.N.wheel);
  const trap = (m, k, known) => think(m, known.filter((i) => i !== k.answer));
  const vote = (m, deck) => Math.floor(R.roll(m) * deck.length);
  // Any perk; a shield goes up against whoever has hurt this king most, then the leader.
  function perk(m, k, deck) {
    const id = deck[Math.floor(R.roll(m) * deck.length)];
    const arg = id === "shield" ? R.crowd(m).sort((a, b) => (k.dealt[b] || 0) - (k.dealt[a] || 0) || m.score[b] - m.score[a] || a - b)[0] : id === "pick" ? R.questions(m)[Math.floor(R.roll(m) * R.questions(m).length)] : undefined;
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
  const hunt = (m, k, list, known) => { const out = new Set(); for (let i = 0; i < 40 && out.size < R.hunts(m); i++) out.add(think(m, R.roll(m) < 0.5 ? known.filter((x) => R.bounty(m, list, x)) : known)); out.delete(null); return [...out]; };
  return { wheel, know, hide, guess, trap, vote, perk, clue, call, accuse, hunt };
})();
