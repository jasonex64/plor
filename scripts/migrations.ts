// The live database's migrations (docs/milestones/PROCESS-database-on-merge.md):
//   npm run migrations -- check   Fails if a file in supabase/migrations removes or renames something and doesn't say so in a
//                                 "-- removes: <what>" line, or is new and numbered below origin/main's newest. CI runs it on
//                                 every pull request and on main.
//   npm run migrations -- push    Applies the files the live database lacks. Only .github/workflows/migrate.yml runs it, on
//                                 main; it reads SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF and never prints them.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const MIGRATIONS = join("supabase", "migrations");
// Supabase's CA, which the app and `npm run base -- hosted` verify against too.
const CA_FILE = join("supabase", "certs", "prod-ca-2021.crt");

// On the live database before the check existed, and an applied file is never edited (DECISIONS.md, Database migrations).
const BEFORE_THE_CHECK = new Set([
  "20261028140000_baseline.sql",
  "20261113073306_drop_friend_invite.sql",
  "20261114023236_drop_end_guest_run.sql",
  "20261114071510_drop_calendar_numbers.sql",
  "20261128234918_wipe_old_offbeat.sql",
]);

// Comments, strings and dollar-quoted bodies, in the order they open.
const NOT_CODE = /(--[^\n]*|\/\*[\s\S]*?\*\/)|'(?:[^']|'')*'|(\$\w*\$)([\s\S]*?)\2/g;
// A rename counts: the live site still asks for the old name.
const REMOVES = [
  /^drop\s+(table|foreign\s+table|(materialized\s+)?view|function|procedure|routine|aggregate|schema|type|domain|sequence|extension|owned)\b/i,
  /^alter\s+(foreign\s+)?table\b[\s\S]*\bdrop\s+(?!constraint\b|not\s+null\b|default\b|expression\b|identity\b)/i,
  /^alter\s+type\b[\s\S]*\bdrop\s+attribute\b/i,
  /^alter\s+(foreign\s+table|table|(materialized\s+)?view|function|procedure|routine|schema|type|domain|sequence)\b[\s\S]*\b(rename\s+(?!constraint\b)|set\s+schema\b)/i,
  /^truncate\b/i,
  /\bdelete\s+from\b/i,
];
const EXECUTES_ONE = /\bexecute\b[\s\S]*\b(drop|truncate|delete|rename)\b/i;

// The statements of `sql` that take something away when the file runs. A `do` block runs then, so its body counts, and so does
// SQL it builds as a string and executes; a function's body runs only when it's called, so it doesn't.
export function removals(sql: string): string[] {
  const uncommented = sql.replace(NOT_CODE, (all, comment: string | undefined) => (comment ? " " : all));
  const bodies: string[] = [];
  const code = uncommented.replace(NOT_CODE, (_, _comment, tag: string | undefined, body: string, at: number) => {
    if (tag && /\bdo(\s+language\s+\w+)?\s*$/i.test(uncommented.slice(0, at))) bodies.push(body);
    return " ";
  });
  const own = code
    .split(";")
    .map((s) => s.replace(/\s+/g, " ").trim())
    // Inside a block a statement can follow "begin", "then", "else" or "loop".
    .map((s) => s.replace(/^(?:.*\b(?:begin|then|else|loop)\s+)(?=(?:drop|alter|truncate|delete)\b)/i, ""))
    .filter((s) => REMOVES.some((r) => r.test(s)));
  const built = bodies.filter((b) => EXECUTES_ONE.test(b)).map((b) => b.replace(/\s+/g, " ").trim());
  return [...own, ...bodies.flatMap(removals), ...built];
}

// Live applies files as they merge; a fresh database, and so every test, applies them by number. A new file numbered below one
// already on main would run in one order live and in the other in the tests.
export function outOfOrder(files: string[], onMain: string[]): string[] {
  const newest = onMain.toSorted().at(-1) ?? "";
  return files
    .filter((f) => !onMain.includes(f) && f < newest)
    .map((f) => `${f} is new but numbered below ${newest}, which is on main: rename it with a number from now`);
}

export function checkMigrations(files: { file: string; sql: string }[]): string[] {
  return files
    .filter(({ file, sql }) => !BEFORE_THE_CHECK.has(file) && !/^-- removes: *\S/m.test(sql))
    .flatMap(({ file, sql }) => removals(sql).map((s) => `${file}: "${s}" removes something, and the file has no "-- removes: <what>" line`));
}

// The repo is public, so its logs are, and a database error can hold a player's row: in its detail ("Key (email)=(…)"), which
// stands between the error's code and the statement it names, and in the message of a bad value (SQLSTATE class 22), quoted.
export function forPublicLog(output: string): string {
  return output
    .replace(/(ERROR: [^"\\\n]*)\\?"[^\n]*?(\(SQLSTATE 22\w{3}\))/g, "$1[value left out] $2")
    .replace(/(\(SQLSTATE \w{5}\))[\s\S]*(?=(?:\n|\\n)At statement)|(\(SQLSTATE \w{5}\))(?![\s\S]*(?:\n|\\n)At statement)[\s\S]*/, "$1$2");
}

function check(): number {
  const files = readdirSync(MIGRATIONS).map((file) => ({ file, sql: readFileSync(join(MIGRATIONS, file), "utf8") }));
  const main = spawnSync("git", ["ls-tree", "--name-only", "origin/main", `${MIGRATIONS.replaceAll("\\", "/")}/`], { encoding: "utf8" });
  if (main.status !== 0) throw new Error(`can't read origin/main: ${main.stderr}`);
  const onMain = main.stdout.split("\n").filter(Boolean).map((path) => basename(path));
  const errors = [...checkMigrations(files), ...outOfOrder(files.map(({ file }) => file), onMain)];
  for (const e of errors) console.error(e);
  if (errors.length === 0) console.log(`MIGRATIONS OK: ${files.length} files`);
  return errors.length === 0 ? 0 : 1;
}

export function pushCommand(env: NodeJS.ProcessEnv): { args: string[]; env: NodeJS.ProcessEnv } {
  const { SUPABASE_ACCESS_TOKEN: token, SUPABASE_PROJECT_REF: ref } = env;
  if (!token || !ref) throw new Error("SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF must be set (the production-database environment on GitHub)");
  return {
    // --include-all: two pull requests can both pass the order check and then merge the older one last.
    args: ["db", "push", "--project-ref", ref, "--include-all", "--yes"],
    // Without these two the CLI encrypts but accepts any certificate.
    env: { ...env, PGSSLMODE: "verify-full", PGSSLROOTCERT: resolve(CA_FILE) },
  };
}

function push(): number {
  const { args, env } = pushCommand(process.env);
  const r = spawnSync(join("node_modules", ".bin", "supabase"), args, { encoding: "utf8", env });
  if (r.error) throw r.error;
  process.stdout.write(forPublicLog(r.stdout));
  process.stderr.write(forPublicLog(r.stderr));
  return r.status ?? 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const commands: Record<string, () => number> = { check, push };
  const command = commands[process.argv[2] ?? ""];
  if (!command) throw new Error("Usage: npm run migrations -- check | push");
  process.exitCode = command();
}
