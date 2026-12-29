// Made-up matches between the bots, for the ticket's table: node docs/research/mocks/47a/sim.mjs [matches a size] [health for each player in the crowd] [players]
import { fileURLToPath } from "node:url";
import { isMainThread } from "node:worker_threads";
import "./rules.js";
import "./bots.js";
import "./content.js";
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;

// Bots play whole matches. rules.test.mjs uses this too; page.js has its own loop, with a person in it.
export function play(players, seed, styles = Array(players).fill("casual")) {
  const S = styles.map((id) => B.STYLES[id]);
  const m = R.newMatch({ players, seed, topics: Object.keys(C.lists).filter((t) => !C.strict.includes(t)) });
  R.spin(m, m.score.map(() => B.wheel(m)));
  const log = { found: [], kingPay: [], crowdPay: [], reigns: [], kings: new Set(m.kings.map((k) => k.p)), before: null, half: null, first: m.kings.map((k) => k.p), greedy: [], blank: [], quests: [], falls: 0, sprung: [], reigning: [], words: [], hits: [], crowns: [], dares: [] };
  while (!R.matchOver(m)) {
    if (m.round === m.rounds - 1) log.before = m.score.slice();
    if (m.round === m.rounds / 2) log.half = m.score.slice();
    R.startRound(m, C.lists);
    const start = m.score.slice(), on = m.kings.map((k) => k.p), list = C.lists[m.topic], known = S.map((x) => B.know(m, list, x));
    const crowd = R.crowd(m), reign = m.kings.map((k) => k.reign);
    if (m.twist === "auction") R.auction(m, m.score.map(() => B.bid(m)));
    if (m.twist === "strike") R.strike(m, list, crowd.map((p) => ({ p, i: B.hide(m, null, list, known[p], S[p]) })), m.kings.map((k) => B.hunt(m, k, list, known[k.p], S[k.p])));
    else {
      for (const k of m.kings) R.hide(m, k, list, B.hide(m, k, list, known[k.p], S[k.p]));
      for (const k of m.kings) { R.trap(m, k, B.trap(m)); if (B.dare(m, k)) R.dare(m, k); }
      const tale = m.twist === "tale";
      if (tale) for (const k of m.kings) k.clue = B.clue(m, R.clues(m, k, list));
      else B.hints(m, list);
      const throws = crowd.map((p) => { const calls = tale ? m.kings.map(() => B.call(m)) : []; return { p, calls, ...B.guess(m, p, list, known[p], B.plan(m, m.throws, S[p]), m.kings.flatMap((k, j) => (calls[j] ? [k.clue] : [])), S[p]) }; });
      throws.forEach((s) => { log.blank.push(!s.is.length); R.fill(m, list, s.is, m.throws); });
      const events = R.land(m, list, throws), shown = m.twist === "masks" ? R.mask(m, events) : null;
      if (shown) R.accuse(m, shown, Object.fromEntries(m.score.flatMap((_, p) => (p === shown.p ? [] : [[p, B.accuse(m, p, list, shown)]]))));
      events.forEach((e) => { if (m.quests[e.p]) log.quests.push(e.questPts > 0); });
      if (m.twist !== "last") for (const k of m.kings) log.reigning.push({ curses: k.curses.map((c) => c.id), strict: m.strict, banned: k.banned.length, must: Boolean(k.must), perk: k.perk, found: k.found, reign: k.reign, p: k.p, before: start[k.p] });
      for (const e of events) for (const w of e.words) log.words.push([list[w.i][1], R.bounty(m, list, w.i) > 0, w.kind, w.pts / R.worth(m)]);
      for (const p of crowd) log.hits.push([styles[p], m.kings.some((k) => k.guessers.includes(p))]);
      for (const k of m.kings) if (k.dare) log.dares.push([!k.found, k.darePts || k.lostPts]);
      m.kings.forEach((k) => log.sprung.push(k.trapPts / R.worth(m)));
      m.kings.forEach((k, i) => { if (m.twist !== "last") log.found.push([reign[i], k.found]); const b = R.bounty(m, list, k.answer); log.greedy.push([b > 0, k.found]); });
    }
    for (const e of R.endRound(m)) { log.kings.add(e.heir); log.crowns.push([m.round, e.guessed, e.slayer > 0, e.heir]); log.reigns.push(reign[e.seat] + 1); log.falls++; }
    for (const q of log.reigning) if (q.pts === undefined) { q.pts = m.score[q.p] - q.before; q.stood = m.kings.some((k) => k.p === q.p); }
    if (m.twist !== "last") m.score.forEach((s, p) => (on.includes(p) ? log.kingPay : log.crowdPay).push(s - start[p]));
    if (R.matchOver(m)) break;
    const deck = R.curses(m), perks = m.kings.map((k) => R.perks(m, k, deck));
    if (!deck.length) for (const p of R.crowd(m)) { const ups = R.upgrades(m, p); if (ups.length) R.upgrade(m, p, ups[B.vote(m, ups)]); }
    m.kings.forEach((k, i) => { if (perks[i].length) R.perk(m, k, ...B.perk(m, k, perks[i])); });
    if (deck.length) R.vote(m, deck, R.crowd(m).map(() => B.vote(m, deck)), C.strict);
  }
  return { m, log };
}

if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const matches = Number(process.argv[2] || 200), mean = (a) => a.reduce((x, y) => x + Number(y), 0) / a.length, pct = (a) => Math.round(100 * mean(a)) + "%";
  if (process.argv[3]) R.N.health = Number(process.argv[3]);
  for (const players of process.argv[4] ? [Number(process.argv[4])] : [4, 8, 9, 12, 16]) {
    const found = [[], [], []], king = [], crowd = [], was = [], held = [], reigns = [], greedy = [], safe = [], blank = [], quests = [], falls = [], sprung = [];
    for (let seed = 1; seed <= matches; seed++) {
      const { m, log } = play(players, seed), top = Math.max(...m.score), winner = m.score.indexOf(top);
      for (const [reign, hit] of log.found) found[Math.min(reign, 2)].push(hit);
      for (const [g, hit] of log.greedy) (g ? greedy : safe).push(hit);
      king.push(...log.kingPay); crowd.push(...log.crowdPay); reigns.push(...log.reigns); blank.push(...log.blank); quests.push(...log.quests); falls.push(log.falls); sprung.push(...log.sprung);
      was.push(log.kings.has(winner)); held.push(log.before.indexOf(Math.max(...log.before)) === winner);
    }
    console.log(`${players} players: king's answer guessed in the 1st, 2nd and later rounds of a reign ${found.map(pct).join(", ")}; found when greedy ${pct(greedy)}, when safe ${pct(safe)}; points a round, king ${mean(king).toFixed(1)}, crowd ${mean(crowd).toFixed(1)}; winner had been king ${pct(was)}; leader before the last round won ${pct(held)}; ${mean(falls).toFixed(1)} kings fall a match; a finished reign lasts ${mean(reigns).toFixed(1)} rounds; nothing thrown ${pct(blank)}; quests done ${pct(quests)}; the trap pays ${mean(sprung).toFixed(1)}`);
  }
}
