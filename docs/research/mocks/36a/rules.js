// Planted (working name), M36: the rules, with no page in them. The mock page and rules.test.mjs both load this file.
// The same seed and the same moves always give the same match.
globalThis.Planted = (() => {
  const N = {
    values: [1, 2, 3],   // what a plain, an odd and a weird word pay per guesser fooled
    maxChars: 120,       // longest sentence, rounds 1 and 2
    maxCharsDouble: 150, // longest sentence in the double plant
    minWords: 4,         // shortest sentence
    catch: 1,            // a guesser's pay for tapping a planted word
    bothBonus: 1,        // a guesser's extra pay for tapping both words of a double plant
    finalMult: 2,        // the double plant pays the two values added up, times this, per guesser who taps neither
    cleanPay: 2,         // the clean player's pay per guesser who taps any word of theirs
    cleanCall: 2,        // a guesser's pay for calling a clean sentence clean
    nonsenseCall: 1,     // a guesser's pay for calling nonsense when over half the guessers do
    rival: 2,            // for fooling the bigger share of guessers in your group; 1 each on a tie
    customValue: 4,      // what a word pays when your rival typed it for you in the hand-picked round
    customLen: [3, 14],  // letters in a typed word
    kudos: 1,            // points per kudos, added at the end
    endings: ["s", "es", "d", "ed", "ing", "ly", "er", "est"],   // a code word may take one of these
    pickSecs: 20,        // to pick or type your rival's word
    writeSecs: 75,
    guessSecs: 25        // per sentence; both times are the lobby's defaults, the host can change them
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

  // Pairs; with an odd count the last group is three. Four players at least, so everyone has someone to guess.
  function groupsFor(ids, rand) {
    if (ids.length < 4) throw new Error("Planted needs 4 players or more");
    const order = shuffle(ids, rand), groups = [];
    for (let i = 0; i + 1 < order.length - (order.length % 2); i += 2) groups.push([order[i], order[i + 1]]);
    if (order.length % 2) groups[groups.length - 1].push(order[order.length - 1]);
    return groups;
  }
  // In the hand-picked round each player is given their word by the one before them in their group.
  function giverOf(group, p) {
    const i = group.indexOf(p);
    return group[(i + group.length - 1) % group.length];
  }
  // One clean player a round, never the one who was clean before.
  function pickClean(ids, rand, before) {
    const pool = ids.filter((p) => !before.includes(p));
    return pool[Math.floor(rand() * pool.length)];
  }

  // A sentence as pieces: words that can be tapped, and what lies between them.
  function pieces(text) {
    const out = [], re = /[A-Za-z']+/g;
    let at = 0, m;
    while ((m = re.exec(text))) {
      if (m.index > at) out.push({ t: text.slice(at, m.index), word: false });
      out.push({ t: m[0], word: true });
      at = m.index + m[0].length;
    }
    if (at < text.length) out.push({ t: text.slice(at), word: false });
    return out;
  }
  const words = (text) => pieces(text).filter((x) => x.word).map((x) => x.t.toLowerCase());

  // Does this word of a sentence count as the code word? The word itself, or the word with one ending added,
  // with the usual spelling changes: bake, baking; run, running; carry, carried; happy, happily.
  // No irregular forms (eat, ate) and nothing added in front.
  function matches(code, word) {
    const c = code.toLowerCase(), w = word.toLowerCase();
    if (w === c) return true;
    const stems = [c, c + c[c.length - 1]];
    if (c.endsWith("e")) stems.push(c.slice(0, -1));
    if (c.endsWith("y")) stems.push(c.slice(0, -1) + "i");
    return N.endings.some((e) => stems.some((st) => w === st + e));
  }
  const holds = (ws, code) => ws.some((w) => matches(code, w));

  // What is wrong with a sentence, in words for the writer, or null.
  function problem(text, codeWords, double) {
    const max = double ? N.maxCharsDouble : N.maxChars, ws = words(text);
    if (text.trim().length > max) return "Too long: " + max + " characters at most.";
    if (ws.length < N.minWords) return "Write a whole sentence: " + N.minWords + " words or more.";
    for (const w of codeWords) if (!holds(ws, w)) return "Your sentence needs the word " + w + ". An ending like -s, -ed, -ing or -ly is fine.";
    return null;
  }

  // A word typed for a rival: letters only, one word. (The app also runs it through the bad-word list.)
  function customProblem(word) {
    const w = word.trim();
    if (!/^[A-Za-z]+$/.test(w)) return "One word, letters only.";
    if (w.length < N.customLen[0] || w.length > N.customLen[1]) return "Between " + N.customLen[0] + " and " + N.customLen[1] + " letters.";
    return null;
  }
  // The end: each kudos is worth N.kudos, and whoever has the most is the best writer (all of them, if tied; nobody at zero).
  function finalScores(score, kudos) { return score.map((s, p) => s + (kudos[p] || 0) * N.kudos); }
  function bestWriters(kudos) {
    const top = Math.max(0, ...kudos);
    return top ? kudos.map((k, p) => (k === top ? p : -1)).filter((p) => p >= 0) : [];
  }

  // plays[p] = { text, clean, codes: [{ w, v }] }   (codes is empty for the clean player, two long in the double plant)
  // guesses[q][p] = { type: "tap", taps: [word, ...] } | { type: "nonsense" } | { type: "clean" } | nothing (ran out of time)
  // Returns { points: { p: n }, by: { p: { thrown, fooled, share, rival, got, from: { q: { result, writer, guesser } } } } }
  function scoreRound(groups, plays, guesses) {
    const ids = groups.flat(), points = {}, by = {};
    ids.forEach((p) => { points[p] = 0; });
    for (const group of groups) {
      const outs = ids.filter((q) => !group.includes(q));
      for (const p of group) {
        const play = plays[p], codes = play.codes.map((c) => c.w);
        const of = (q) => (guesses[q] && guesses[q][p]) || { type: "none" };
        const calls = outs.filter((q) => of(q).type === "nonsense").length;
        const d = { thrown: calls * 2 > outs.length, fooled: 0, share: 0, rival: 0, got: 0, from: {} };
        for (const q of outs) {
          const g = of(q), taps = g.type === "tap" ? g.taps.map((w) => w.toLowerCase()) : [];
          let result, writer = 0, guesser = 0;
          if (d.thrown) {
            result = g.type === "nonsense" ? "called nonsense" : "thrown out";
            if (g.type === "nonsense") guesser = N.nonsenseCall;
          } else if (play.clean) {
            if (g.type === "clean") { result = "called clean"; guesser = N.cleanCall; }
            else if (taps.length) { result = "baited"; writer = N.cleanPay; d.fooled++; }
            else result = "no guess";
          } else {
            const hits = codes.filter((w) => holds(taps, w)).length;
            if (hits) {
              result = hits === codes.length ? "caught" : "caught one";
              guesser = hits * N.catch + (hits === 2 ? N.bothBonus : 0);
              if (codes.length === 1) writer = 0;
            } else {
              result = "fooled"; d.fooled++;
              const sum = play.codes.reduce((s, c) => s + c.v, 0);
              writer = codes.length === 2 ? sum * N.finalMult : sum;
            }
          }
          d.from[q] = { result, writer, guesser };
          d.got += writer; points[p] += writer; points[q] += guesser;
        }
        d.share = d.fooled / outs.length;
        by[p] = d;
      }
      const top = Math.max(...group.map((p) => by[p].share));
      if (top > 0) {
        const best = group.filter((p) => by[p].share === top);
        for (const p of best) { by[p].rival = best.length === 1 ? N.rival : 1; points[p] += by[p].rival; }
      }
    }
    return { points, by };
  }

  return { N, rng, shuffle, groupsFor, giverOf, pickClean, pieces, words, matches, problem, customProblem, finalScores, bestWriters, scoreRound };
})();
