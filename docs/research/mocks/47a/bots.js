// The scripted players of the Overthrown mock: how they pick, throw and vote. Guesses about real players, not data.
globalThis.OverthrownBots = (() => {
  const R = globalThis.Overthrown;
  const KNOW = [0.95, 0.45, 0.07];   // the chance a bot knows a common, uncommon or rare answer
  const HIDE_FROM = 12;              // a king thinks of this many answers and takes the most obscure; half when hurried

  // What each player knows of a list, best known answers first.
  const know = (m, list) => list.flatMap(([, tier], i) => (R.roll(m) < KNOW[tier] ? [i] : []));
  function think(m, from) {   // better known answers come to mind first
    if (!from.length) return null;
    let x = R.roll(m) * from.reduce((n, i) => n + 1 / (i + 4), 0);
    for (const i of from) if ((x -= 1 / (i + 4)) <= 0) return i;
    return from[from.length - 1];
  }
  function hide(m, k, list, known) {
    const from = known.filter((i) => !R.problem(k, list, i));
    let answer = null;
    for (let n = R.has(k, "hurry") ? HIDE_FROM / 2 : HIDE_FROM; n > 0; n--) {
      const i = think(m, from);
      if (i !== null && (answer === null || i > answer)) answer = i;
    }
    return answer;
  }
  // A trap on something well known that hasn't been thrown.
  const trap = (m, k, list, known) => think(m, known.filter((i) => !R.trapProblem(k, list, i)));
  // The shield goes up from the reign's second break, against whoever has hit most.
  const shield = (m, k) => (k.shielded || k.reign < 2 ? null : R.crowd(m, k.side).sort((a, b) => (k.hits[b] || 0) - (k.hits[a] || 0) || a - b)[0]);
  // A guess at king k: something known, not thrown yet, and matching what the curses tell.
  function guess(m, k, list, known) {
    const t = R.tells(k, list), fits = (i) => (t.tier === null || list[i][1] === t.tier) && (t.size === null || R.size(list[i][0]) === t.size);
    const from = known.filter((i) => !R.shotProblem(k, list, i));
    return think(m, from.filter(fits)) ?? think(m, from);
  }
  const shoot = (m, p, list, known) => (R.open(m, R.target(m, p)) ? guess(m, R.target(m, p), list, known) : think(m, known));
  const vote = (m, deck) => Math.floor(R.roll(m) * deck.length);
  return { know, hide, trap, shield, guess, shoot, vote };
})();
