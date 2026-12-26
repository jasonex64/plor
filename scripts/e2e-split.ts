// Shares the e2e suite out over CI's machines by how long each part took, not by how many tests it holds (M21 21d): Playwright's
// own --shard counts tests, and one whole live match lasts as long as thirty page checks. The parts are a file at one screen size
// (a Playwright project), never less, as some files' tests rely on the one before.
//   npm run e2e:split -- <n>/<machines>      the parts of machine n, as a Playwright --test-list file, to stdout
//   npm run e2e:split -- times <log>...      rewrites e2e/times.json from the logs of one CI run's shards
// A part with no time yet counts as an average one, and a time gone stale only makes the machines uneven: every part always runs.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export type Times = Record<string, number>;

const ROOT = join(import.meta.dirname, "..");
const TIMES = join(ROOT, "e2e", "times.json");
// A finished test in the list reporter's log: "[phone] › e2e/feed.e2e.ts:12:1 › a title @visual (4.2s)".
const TEST = /\[([^\]]+)\] › (?:e2e\/)?(\S+\.e2e\.ts):\d+:\d+ › /;
const TOOK = /\((\d+(?:\.\d+)?)(ms|s|m)\)\s*$/;
const SECONDS = { ms: 0.001, s: 1, m: 60 };

// What `playwright test --list --reporter=json` prints: a suite per file, holding its tests and its describe blocks.
type Suite = { specs: { file: string; tests: { projectName: string }[] }[]; suites?: Suite[] };

// Every part Playwright would run, each once. From its own data, not its printed lines: a file whose name a pattern here didn't
// expect would run on no machine, with every check green.
export function partsOf(list: { suites: Suite[] }): string[] {
  const parts = new Set<string>();
  const visit = (suite: Suite) => {
    for (const spec of suite.specs) for (const test of spec.tests) parts.add(`[${test.projectName}] › ${spec.file}`);
    suite.suites?.forEach(visit);
  };
  list.suites.forEach(visit);
  return [...parts].sort();
}

// Seconds a part took, a test's retry included, as it holds the machine too.
export function timesOf(log: string): Times {
  const times: Times = {};
  for (const line of log.replace(/\u001b\[[0-9;]*m/g, "").split("\n")) {
    const test = TEST.exec(line);
    const took = TOOK.exec(line);
    if (!test || !took) continue;
    const part = `[${test[1]}] › ${test[2]}`;
    times[part] = (times[part] ?? 0) + Number(took[1]) * SECONDS[took[2] as keyof typeof SECONDS];
  }
  return Object.fromEntries(Object.entries(times).sort().map(([part, s]) => [part, Math.round(s)]));
}

// The longest part first, each to the machine with the least so far.
export function split(parts: string[], times: Times, machines: number): string[][] {
  const known = parts.filter((p) => p in times).map((p) => times[p]);
  const average = known.length ? known.reduce((a, b) => a + b, 0) / known.length : 1;
  const time = (part: string) => times[part] ?? average;
  const shares = Array.from({ length: machines }, () => ({ parts: [] as string[], seconds: 0 }));
  for (const part of [...parts].sort((a, b) => time(b) - time(a) || (a < b ? -1 : 1))) {
    const least = shares.reduce((a, b) => (b.seconds < a.seconds ? b : a));
    least.parts.push(part);
    least.seconds += time(part);
  }
  return shares.map((s) => s.parts);
}

function main([first, ...logs]: string[]): void {
  if (first === "times") {
    const times = timesOf(logs.map((log) => readFileSync(log, "utf8")).join("\n"));
    if (!Object.keys(times).length) throw new Error("no finished test in those logs");
    writeFileSync(TIMES, JSON.stringify(times, null, 2) + "\n");
    console.log(`TIMES ${Object.keys(times).length} parts, ${Object.values(times).reduce((a, b) => a + b, 0)} s`);
    return;
  }
  const [n, machines] = (/^(\d+)\/(\d+)$/.exec(first ?? "") ?? []).slice(1).map(Number);
  if (!n || !machines || n > machines) throw new Error("usage: npm run e2e:split -- <n>/<machines> | times <log>...");
  const list = execFileSync("npx", ["playwright", "test", "--list", "--reporter=json"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, shell: process.platform === "win32" });
  const share = split(partsOf(JSON.parse(list) as { suites: Suite[] }), JSON.parse(readFileSync(TIMES, "utf8")) as Times, machines)[n - 1];
  if (!share.length) throw new Error(`machine ${n} of ${machines} has nothing to run`);
  console.log(share.join("\n"));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main(process.argv.slice(2));
