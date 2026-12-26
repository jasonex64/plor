// Made-up matches between the bots, for the ticket's table: node docs/research/mocks/47a/sim.mjs [matches a size] [hearts]
import { fileURLToPath } from "node:url";
import "./rules.js";
import "./bots.js";
import "./content.js";
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;

// Bots play whole matches. rules.test.mjs uses this too; page.js has its own loop, with a person in it.
export function play(players, seed, first) {
  const m = R.newMatch({ players, seed, topics: Object.keys(C.lists), first }), log = { reigns: [], found: [], kingPay: [], crowdPay: [], kings: new Set(m.kings.map((k) => k.p)), before: null };
  while (!R.matchOver(m)) {
    if (m.round === m.rounds - 1) log.before = m.score.slice();
    R.startRound(m, C.lists);
    const start = m.score.slice(), on = m.kings.map((k) => k.p);
    const list = C.lists[m.topic], known = m.score.map(() => B.know(m, list)), reign = m.kings.map((k) => k.reign);
    for (const k of m.kings) R.hide(m, k, list, B.hide(m, k, list, known[k.p]));
    if (m.kings.length === 2) m.kings.forEach((k, i) => R.raid(m, k, list, B.guess(m, m.kings[1 - i], list, known[k.p])));
    while (!R.roundOver(m)) {
      if (m.wave) for (const k of m.kings) if (R.open(m, k)) R.trap(m, k, list, B.trap(m, k, list, known[k.p]));
      const shots = known.flatMap((kn, p) => { if (R.isKing(m, p)) return []; const i = B.shoot(m, p, list, kn); return i === null ? [] : [{ p, i, t: Math.floor(R.roll(m) * 20000) }]; });
      R.wave(m, list, shots);
    }
    m.kings.forEach((k, i) => log.found.push([reign[i], k.found !== null]));
    for (const e of R.endRound(m)) if (e.kind === "fell") { log.kings.add(e.heir); log.reigns.push(reign[e.side] + 1); }
    m.score.forEach((s, p) => (on.includes(p) ? log.kingPay : log.crowdPay).push(s - start[p]));
    for (const k of m.kings) if (k.reign && !R.matchOver(m)) {
      const deck = R.cards(m, k);
      const p = B.shield(m, k);
      if (p !== null) R.shield(m, k, p);
      if (deck.length) R.curse(m, k, deck, R.crowd(m, k.side).map(() => B.vote(m, deck)));
    }
  }
  return { m, log };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const matches = Number(process.argv[2] || 200), mean = (a) => a.reduce((x, y) => x + Number(y), 0) / a.length, pct = (a) => Math.round(100 * mean(a)) + "%";
  if (process.argv[3]) R.N.hearts = Number(process.argv[3]);
  for (const players of [4, 8, 16]) {
    const found = [[], [], [], []], king = [], crowd = [], was = [], held = [], reigns = [];
    for (let seed = 1; seed <= matches; seed++) {
      const { m, log } = play(players, seed), top = Math.max(...m.score), winner = m.score.indexOf(top);
      for (const [reign, hit] of log.found) if (reign < 4) found[reign].push(hit);
      king.push(...log.kingPay); crowd.push(...log.crowdPay); reigns.push(...log.reigns);
      was.push(log.kings.has(winner)); held.push(log.before.indexOf(Math.max(...log.before)) === winner);
    }
    console.log(`${players} players: king found ${found.map(pct).join(", ")}; points a round, king ${mean(king).toFixed(1)}, crowd ${mean(crowd).toFixed(1)}; winner had been king ${pct(was)}; leader before the last round won ${pct(held)}; a finished reign lasts ${mean(reigns).toFixed(1)} rounds`);
  }
}
