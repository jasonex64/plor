// Who wins when different kinds of player meet, and what helps: node docs/research/mocks/47a/lab.mjs [matches] [players] [mix]
// Every seat gets a random kind of player from STYLES in bots.js. With `mix` the name of one kind, that is one of them among casual players.
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { play } from "./sim.mjs";
const R = globalThis.Overthrown, KINDS = Object.keys(globalThis.OverthrownBots.STYLES);

const add = (o, key, ...values) => { const row = (o[key] ??= [0, ...values.map(() => 0)]); row[0]++; values.forEach((v, i) => { row[i + 1] += Number(v); }); };
function run({ from, to, players, mix, numbers }) {
  for (const [key, value] of Object.entries(numbers)) R.N[key] = value;   // to try other numbers without editing the rules
  const t = { kinds: {}, curses: {}, perks: {}, upgrades: {}, words: {}, race: {}, crowns: {}, dares: {}, hits: {} };
  for (let seed = from; seed < to; seed++) {
    const draw = { r: seed * 7919 }, pick = () => Math.floor(R.roll(draw) * players), one = pick();
    const styles = Array.from({ length: players }, (_, p) => (mix === "mix" ? KINDS[Math.floor(R.roll(draw) * KINDS.length)] : p === one ? mix : "casual"));
    const { m, log } = play(players, seed, styles), top = Math.max(...m.score), share = 1 / m.score.filter((s) => s === top).length, won = (p) => (m.score[p] === top ? share : 0);
    styles.forEach((id, p) => add(t.kinds, id, won(p), m.score[p], log.kings.has(p)));
    m.upgrades.forEach((ups, p) => ups.forEach((u) => add(t.upgrades, u.id, won(p))));
    for (const k of log.reigning) {
      add(t.perks, k.perk || "none", k.found, k.pts, k.stood);
      if (k.reign) for (const id of k.strict ? ["strict"] : k.curses.length ? k.curses : ["none"]) add(t.curses, id, k.found, k.pts, k.stood);
    }
    for (const [tier, bounty, kind, pts] of log.words) { add(t.words, ["common", "uncommon", "rare"][tier] + (bounty ? " on a bounty" : ""), pts, kind === "crit"); }
    const order = log.before.map((s, p) => [s, p]).sort((a, b) => b[0] - a[0]).map(([, p]) => p), half = log.half.map((s, p) => [s, p]).sort((a, b) => b[0] - a[0]).map(([, p]) => p);
    add(t.race, "all", won(order[0]), order.slice(Math.ceil(players / 2)).reduce((n, p) => n + won(p), 0), won(half[0]), half.slice(Math.ceil(players / 2)).reduce((n, p) => n + won(p), 0), log.falls, log.kings.has(m.score.indexOf(top)), m.kings.reduce((n, k) => n + won(k.p), 0));
    for (const [id, hit] of log.hits) { add(t.hits, id, hit); add(t.hits, "all", hit); }
    for (const c of log.crowns) add(t.crowns, "all", c[1], c[2]);
    for (const d of log.dares) add(t.dares, "all", ...d);
    add(t.race, "first", log.first.reduce((n, p) => n + won(p), 0) / log.first.length);
    add(t.race, "slayer", log.crowns.some((c) => c[0] === m.rounds && c[2] && won(c[3])));
    add(t.race, "top", top);
    add(t.race, "pay", log.kingPay.reduce((a, b) => a + b, 0) / log.kingPay.length, log.crowdPay.reduce((a, b) => a + b, 0) / log.crowdPay.length);
  }
  return t;
}

if (!isMainThread) parentPort.postMessage(run(workerData));
else {
  const matches = Number(process.argv[2] || 1000), players = Number(process.argv[3] || 8), mix = process.argv[4] || "mix", numbers = JSON.parse(process.argv[5] || "{}"), cores = availableParallelism(), size = Math.ceil(matches / cores);
  const parts = await Promise.all(Array.from({ length: cores }, (_, i) => new Promise((ok, no) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { from: 1 + i * size, to: 1 + Math.min(matches, (i + 1) * size), players, mix, numbers } });
    w.on("message", ok); w.on("error", no);
  })));
  const all = {};
  for (const part of parts) for (const [table, rows] of Object.entries(part)) for (const [key, row] of Object.entries(rows)) { const sum = ((all[table] ??= {})[key] ??= row.map(() => 0)); row.forEach((v, i) => { sum[i] += v; }); }
  const pct = (row, i) => Math.round((100 * row[i]) / row[0]) + "%", avg = (row, i) => (row[i] / row[0]).toFixed(1), rows = (table) => Object.entries(all[table]).sort((a, b) => b[1][1] / b[1][0] - a[1][1] / a[1][0]);
  const [n, lead, back, early, late, falls, was, last] = all.race.all, pay = all.race.pay;
  console.log(`${n} matches of ${players} (${mix}). An even share of wins is ${Math.round(100 / players)}%.`);
  console.log(`  points a round: king ${avg(pay, 1)}, crowd ${avg(pay, 2)}; ${(falls / n).toFixed(1)} kings fall a match; ${Math.round((100 * was) / n)}% of winners had been king, ${Math.round((100 * last) / n)}% wear a crown at the end; the first king wins ${pct(all.race.first, 1)}; ${pct(all.race.slayer, 1)} of matches go to a kingslayer of the last round`);
  console.log(`  wins by whoever leads at half time ${Math.round((100 * early) / n)}%, before the last round ${Math.round((100 * lead) / n)}%; by the bottom half at half time ${Math.round((100 * late) / n)}%, before the last round ${Math.round((100 * back) / n)}%`);
  console.log(`  a crown goes to someone who guessed the king ${pct(all.crowns.all, 1)}, to a giant slayer from the bottom ${pct(all.crowns.all, 2)}, or else to last place; double or nothing works ${pct(all.dares.all, 1)}, for ${avg(all.dares.all, 2)} points either way; the winner has ${avg(all.race.top, 1)} points`);
  console.log(`  a player guesses the king ${(all.hits.all[1] / n / players).toFixed(1)} times a match; by round in the crowd: ${Object.entries(all.hits).map(([id]) => `${id} ${pct(all.hits[id], 1)}`).join(", ")}`);
  for (const [id, row] of rows("kinds")) console.log(`  ${id.padEnd(10)} wins ${pct(row, 1).padStart(4)}, ${((row[1] / row[0]) * players).toFixed(2)} times an even share; ${avg(row, 2)} points; king at some point ${pct(row, 3)}`);
  console.log("  a surviving king under a curse: " + rows("curses").map(([id, row]) => `${id} found ${pct(row, 1)}, ${avg(row, 2)} points, stays ${pct(row, 3)}`).join("; "));
  console.log("  a king with a perk: " + rows("perks").map(([id, row]) => `${id} found ${pct(row, 1)}, ${avg(row, 2)} points, stays ${pct(row, 3)}`).join("; "));
  console.log("  a player with an upgrade wins, against an even share: " + rows("upgrades").map(([id, row]) => `${id} ${((row[1] / row[0]) * players).toFixed(2)}`).join(", "));
  console.log("  a word earns: " + rows("words").map(([id, row]) => `${id} ${avg(row, 1)} (is the king's ${pct(row, 2)})`).join(", "));
}
