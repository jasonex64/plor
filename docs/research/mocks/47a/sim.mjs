// Made-up matches between the bots, for the ticket's table: node docs/research/mocks/47a/sim.mjs [matches a size] [health for each player in the crowd]
import { fileURLToPath } from "node:url";
import "./rules.js";
import "./bots.js";
import "./content.js";
const R = globalThis.Overthrown, B = globalThis.OverthrownBots, C = globalThis.OverthrownContent;

// Bots play whole matches. rules.test.mjs uses this too; page.js has its own loop, with a person in it.
export function play(players, seed, first) {
  const m = R.newMatch({ players, seed, topics: Object.keys(C.lists).filter((t) => !C.strict.includes(t)), first });
  const log = { found: [], kingPay: [], crowdPay: [], reigns: [], kings: new Set(m.kings.map((k) => k.p)), before: null, greedy: [], blank: [], quests: [] };
  while (!R.matchOver(m)) {
    if (m.round === m.rounds - 1) log.before = m.score.slice();
    R.startRound(m, C.lists);
    const start = m.score.slice(), on = m.kings.map((k) => k.p), list = C.lists[m.topic], known = m.score.map(() => B.know(m, list));
    const crowd = m.score.flatMap((_, p) => (R.isKing(m, p) ? [] : [p])), reign = m.kings.map((k) => k.reign);
    if (m.twist === "strike") R.strike(m, list, crowd.map((p) => ({ p, i: B.hide(m, null, list, known[p]) })), m.kings.map((k) => B.hunt(m, k, list, known[k.p])));
    else {
      for (const k of m.kings) R.hide(m, k, list, B.hide(m, k, list, known[k.p]));
      m.kings.forEach((k, i) => (m.kings.length === 2 ? R.raid(m, k, B.guess(m, k.p, m.kings[1 - i], list, known[k.p], 1)[0] ?? null) : R.trap(m, k, B.trap(m, k, known[k.p]))));
      const tale = m.twist === "tale", throws = crowd.map((p) => ({ p, is: B.guess(m, p, R.target(m, p), list, known[p], tale ? 1 : R.target(m, p).throws) }));
      if (tale) {
        for (const k of m.kings) k.clue = B.clue(m, R.clues(m, k, list));
        for (const s of throws) { const k = R.target(m, s.p); s.call = B.call(m); s.is.push(...B.guess(m, s.p, k, list, known[s.p], k.throws - 1, s.is, s.call ? k.clue : null)); }
      }
      const events = R.land(m, list, throws);
      if (m.twist === "masks") for (const k of m.kings) {
        const shown = R.mask(m, k, events);
        if (shown) R.accuse(m, k, shown, Object.fromEntries([k.p, ...R.crowd(m, k.side)].filter((p) => p !== shown.p).map((p) => [p, B.accuse(m, p, k, list, shown.i)])));
      }
      events.forEach((e) => { if (!e.raid && m.quests[e.p]) log.quests.push(e.questPts > 0); });
      throws.forEach((s) => log.blank.push(!s.is.length));
      m.kings.forEach((k, i) => { if (m.twist !== "last") log.found.push([reign[i], k.found]); const b = R.bounty(m, list, k.answer); log.greedy.push([b > 0, k.found]); });
    }
    for (const e of R.endRound(m)) { log.kings.add(e.heir); log.reigns.push(reign[e.side] + 1); }
    if (m.twist !== "last") m.score.forEach((s, p) => (on.includes(p) ? log.kingPay : log.crowdPay).push(s - start[p]));
    if (R.matchOver(m)) break;
    const decks = m.kings.map((k) => R.curses(m, k)), perks = m.kings.map((k) => R.perks(m, k));
    for (const k of m.kings) if (!R.cursing(m, k)) for (const p of R.crowd(m, k.side)) { const ups = R.upgrades(m, p); if (ups.length) R.upgrade(m, p, ups[B.vote(m, ups)]); }
    m.kings.forEach((k, i) => { if (perks[i].length) R.perk(m, k, ...B.perk(m, k, perks[i])); });
    m.kings.forEach((k, i) => { if (decks[i].length) R.vote(m, k, decks[i], R.crowd(m, k.side).map(() => B.vote(m, decks[i])), C.strict); });
  }
  return { m, log };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const matches = Number(process.argv[2] || 200), mean = (a) => a.reduce((x, y) => x + Number(y), 0) / a.length, pct = (a) => Math.round(100 * mean(a)) + "%";
  if (process.argv[3]) R.N.health = Number(process.argv[3]);
  for (const players of [4, 8, 16]) {
    const found = [[], [], []], king = [], crowd = [], was = [], held = [], reigns = [], greedy = [], safe = [], blank = [], quests = [];
    for (let seed = 1; seed <= matches; seed++) {
      const { m, log } = play(players, seed), top = Math.max(...m.score), winner = m.score.indexOf(top);
      for (const [reign, hit] of log.found) found[Math.min(reign, 2)].push(hit);
      for (const [g, hit] of log.greedy) (g ? greedy : safe).push(hit);
      king.push(...log.kingPay); crowd.push(...log.crowdPay); reigns.push(...log.reigns); blank.push(...log.blank); quests.push(...log.quests);
      was.push(log.kings.has(winner)); held.push(log.before.indexOf(Math.max(...log.before)) === winner);
    }
    console.log(`${players} players: king's answer guessed in the 1st, 2nd and later rounds of a reign ${found.map(pct).join(", ")}; found when greedy ${pct(greedy)}, when safe ${pct(safe)}; points a round, king ${mean(king).toFixed(1)}, crowd ${mean(crowd).toFixed(1)}; winner had been king ${pct(was)}; leader before the last round won ${pct(held)}; a finished reign lasts ${mean(reigns).toFixed(1)} rounds; nothing thrown ${pct(blank)}; quests done ${pct(quests)}`);
  }
}
