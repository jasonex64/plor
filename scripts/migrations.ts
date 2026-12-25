// The live database's migrations (docs/milestones/PROCESS-database-on-merge.md):
//   npm run migrations -- check   Fails if a file in supabase/migrations removes something and doesn't say so in a
//                                 "-- removes: <what>" line. CI runs it on every push.
//   npm run migrations -- push    Applies the files the live database lacks. Only .github/workflows/migrate.yml runs it, on
//                                 main; it reads SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF and never prints them.
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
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
const NOT_CODE = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|(\$\w*\$)([\s\S]*?)\1/g;
const REMOVES = [
  /^drop\s+(table|foreign\s+table|(materialized\s+)?view|function|procedure|routine|aggregate|schema|type|domain|sequence|extension)\b/i,
  /^alter\s+(foreign\s+)?table\b[\s\S]*\bdrop\s+(?!constraint\b|not\s+null\b|default\b|expression\b|identity\b)/i,
  /^truncate\b/i,
  /\bdelete\s+from\b/i,
];

// The statements of `sql` that take something away when the file runs. A `do` block runs then, so its body counts; a function's
// body runs only when it's called, so it doesn't.
export function removals(sql: string): string[] {
  const bodies: string[] = [];
  const code = sql.replace(NOT_CODE, (_, tag: string | undefined, body: string, at: number) => {
    if (tag && /\bdo(\s+language\s+\w+)?\s*$/i.test(sql.slice(0, at))) bodies.push(body);
    return " ";
  });
  const own = code
    .split(";")
    .map((s) => s.replace(/\s+/g, " ").trim())
    // Inside a block a statement can follow "begin", "then", "else" or "loop".
    .map((s) => s.replace(/^(?:.*\b(?:begin|then|else|loop)\s+)(?=(?:drop|alter|truncate|delete)\b)/i, ""))
    .filter((s) => REMOVES.some((r) => r.test(s)));
  return [...own, ...bodies.flatMap(removals)];
}

export function checkMigrations(files: { file: string; sql: string }[]): string[] {
  return files
    .filter(({ file, sql }) => !BEFORE_THE_CHECK.has(file) && !/^-- removes: *\S/m.test(sql))
    .flatMap(({ file, sql }) => removals(sql).map((s) => `${file}: "${s}" removes something, and the file has no "-- removes: <what>" line`));
}

// The repo is public, so its logs are. A database error's detail can hold a row ("Key (email)=(…)"): what stands between the
// error's code and the statement it names is dropped.
export function forPublicLog(output: string): string {
  return output.replace(/(\(SQLSTATE \w{5}\))[\s\S]*?(?=(?:\n|\\n)At statement|"\}|$)/g, "$1");
}

function check(): number {
  const files = readdirSync(MIGRATIONS).map((file) => ({ file, sql: readFileSync(join(MIGRATIONS, file), "utf8") }));
  const errors = checkMigrations(files);
  for (const e of errors) console.error(e);
  if (errors.length === 0) console.log(`MIGRATIONS OK: ${files.length} files`);
  return errors.length === 0 ? 0 : 1;
}

function push(): number {
  const { SUPABASE_ACCESS_TOKEN: token, SUPABASE_PROJECT_REF: ref } = process.env;
  if (!token || !ref) throw new Error("SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF must be set (the production-database environment on GitHub)");
  // --include-all: branches merge out of order, so a file can be older than the last one applied.
  const args = ["db", "push", "--project-ref", ref, "--include-all", "--yes"];
  // Without these two the CLI encrypts but accepts any certificate.
  const env = { ...process.env, PGSSLMODE: "verify-full", PGSSLROOTCERT: resolve(CA_FILE) };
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
