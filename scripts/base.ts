// Loads what the games' answers come from: the researched lists and game 2's dictionary.
// - `npm run base -- fetch dictionary`: builds game 2's dictionary (scripts/dictionary.ts, M16 16a) into a snapshot outside git,
//   data/snapshots/dictionary/<date>.json, and writes its committed manifest, data/manifests/dictionary.json: source, date,
//   method, word count and checksum.
// - `npm run base -- load dictionary`: loads the manifest's snapshot (16d).
// - `npm run base -- load research`: loads every researched list in content/lists/ (M23 23a).
// - `npm run base -- load all`: loads the lists, defines every category in data/categories.json, the one place categories are
//   defined (13e), ends what the files no longer give, and analyzes the base's tables (13e-5).
// - `npm run base -- review <category>…`: what the human reviews of a loaded category (human, 2026-10-24: "Summary + flags
//   (Recommended)"): its count, 20 random members, and flags.
// `load` and `review` take the local stack only (human, 2026-10-24: "Local only (Recommended)") and refuse any other database.
// The hosted database (plor.app) is reached only by the `hosted` commands, run by hand in a real terminal such as PowerShell
// (M15 15e-1; DECISIONS.md, Log, 2026-11-14), never by `load`:
// - `npm run base -- hosted check`: asks for the database's session-mode connection string at a hidden prompt (kept in
//   memory only: never in a file, the environment or the output), then reads inside a read-only transaction and prints the
//   host, the size, whether a base and a dictionary are there, the runs in progress, the list edits made on the site that the files do not hold yet (M23 23b-2; a load refuses while there are any), and what a load would bring. Writes nothing.
// - `npm run base -- hosted load lists`: the same check, then asks you to type the host name it showed (anything else stops with
//   nothing written), then loads the lists and their categories into a database that has a base (M23 23b-3).
// - `npm run base -- hosted load`: the same, into an empty database: the dictionary, then the lists (as `load all`). One with
//   any base already there (a thing or a category) is refused; a load that stopped part-way leaves one, so ask before doing
//   anything else.
// All verify the database's certificate against supabase/certs/prod-ca-2021.crt; there is no way to turn that off.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";
import { pathToFileURL } from "node:url";
import pg from "pg";
import pluralize from "pluralize";
import { type DbConnection, isLocalHost, readDatabaseUrl } from "../src/config/env.ts";
import { BASE_REVIEW_SAMPLE, CATEGORY_MIN_MEMBERS } from "../src/config/tunables.ts";
import { CATEGORIES_FILE, isSubset, parseCategories, type CategoryDef } from "../src/content/categories.ts";
import { type ListEdit, type ListSeen, unfoldedEdits } from "../src/content/list-edits.ts";
import { LISTS_DIR, RESEARCH_SOURCE, parseList, researchKey, type ListTier, type ResearchList } from "../src/content/list.ts";
import { normalize } from "../src/content/puzzle.ts";
import { thingId } from "../src/content/thing-id.ts";
import { isListed } from "../src/game/misses.ts";
import { DICTIONARY_METHOD, type DictionaryEntry, fetchDictionary } from "./dictionary.ts";
import { plainText } from "../src/game/substring-try.ts";

export type Alias = { alias: string; kind: "name" | "synonym" | "plural" };
export type Item = { id: string; name: string; aliases: Alias[]; kind_of?: string[] };

// --- the dictionary's snapshot and manifest ---

const DICTIONARY_SET = "dictionary";
const USER_AGENT = "PlorAnswerDatabase/0.1 (https://github.com/jasonex64/plor; M13 import)";

async function download(url: string): Promise<Buffer> {
  const response = await fetch(url, { headers: { "user-agent": USER_AGENT } });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

type Manifest = { set: string; source: string; snapshot: string; retrieved_at: string; method: string; items: number; sha256: string };
const MANIFEST_PATH = join("data", "manifests", `${DICTIONARY_SET}.json`);
const snapshotPath = (snapshot: string) => join("data", "snapshots", DICTIONARY_SET, `${snapshot}.json`);
const readManifest = () => JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) as Manifest;

function readDictionary(): DictionaryEntry[] {
  const manifest = readManifest();
  // A machine without the snapshot is told what to do, not given ENOENT (13e-5 second review; 13f-4c).
  if (!existsSync(snapshotPath(manifest.snapshot))) {
    throw new Error(`${snapshotPath(manifest.snapshot)} is missing: copy data/snapshots/ from a machine that has it (a set is never fetched on a second machine)`);
  }
  const text = readFileSync(snapshotPath(manifest.snapshot), "utf8");
  const sha256 = createHash("sha256").update(text).digest("hex");
  if (sha256 !== manifest.sha256) throw new Error(`${DICTIONARY_SET}: snapshot ${manifest.snapshot} doesn't match its manifest's checksum`);
  return JSON.parse(text) as DictionaryEntry[];
}

async function fetchDictionarySnapshot(): Promise<void> {
  const items = await fetchDictionary(download);
  const snapshot = new Date().toISOString().slice(0, 10);
  const text = JSON.stringify(items);
  mkdirSync(join("data", "snapshots", DICTIONARY_SET), { recursive: true });
  writeFileSync(snapshotPath(snapshot), text);
  const manifest: Manifest = {
    set: DICTIONARY_SET,
    source: "word-lists",
    snapshot,
    retrieved_at: new Date().toISOString(),
    method: DICTIONARY_METHOD,
    items: items.length,
    sha256: createHash("sha256").update(text).digest("hex"),
  };
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`FETCHED ${DICTIONARY_SET}: ${items.length} items, snapshot ${snapshot}`);
}

// The local stack only: DATABASE_URL must point at this machine (13a, "Local only"). It's parsed as the app parses it
// and pg gets its fields, never the URL, so a query parameter can't send pg to another host (DECISIONS.md, Database
// access from route handlers; M13 13e-5 item 7).
export async function localClient(): Promise<pg.Client> {
  const database = readDatabaseUrl();
  if (!isLocalHost(database.host)) throw new Error(`refusing ${database.host}: 13a loads the local stack only`);
  const client = new pg.Client(database);
  await client.connect();
  return client;
}

// --- the hosted database (M15 15e-1; DECISIONS.md, Log, 2026-11-14) ---

// The transaction-mode pooler's port (DECISIONS.md, Database access from route handlers). The load's lock lives on its
// session (ROADMAP, "The load's gaps for hosted loads"), which that mode doesn't keep.
const TRANSACTION_POOLER_PORT = 6543;
// The CA the app verifies Supabase's certificate with (DECISIONS.md, Database TLS).
const HOSTED_CA_FILE = join("supabase", "certs", "prod-ca-2021.crt");

// The typed connection string, parsed as the app parses DATABASE_URL (any query parameter refused). Its messages never
// echo the string.
export function hostedTarget(raw: string): DbConnection {
  const database = readDatabaseUrl({ DATABASE_URL: raw });
  if (isLocalHost(database.host)) {
    throw new Error(`refusing ${database.host}: hosted check and hosted load are for a hosted database; the local stack takes load all and load dictionary`);
  }
  if (database.port === TRANSACTION_POOLER_PORT) {
    throw new Error(`refusing port ${TRANSACTION_POOLER_PORT}, the transaction-mode pooler: the load needs the session-mode connection string (its lock lives on the session)`);
  }
  return database;
}

// pg's fields and the CA, nothing else: no URL and no option, so the certificate is always verified (pg's default once
// `ca` is given, as in src/lib/db.ts poolConfig).
export function hostedConfig(database: DbConnection): pg.ClientConfig {
  return { ...database, ssl: { ca: readFileSync(HOSTED_CA_FILE, "utf8") } };
}

// A line typed with nothing echoed: Node's own stdin in raw mode. Only a real terminal: there is no fallback to visible
// input or to an environment variable, so the string can't land in a file, a pipe or a log.
export function readHidden(
  question: string,
  input: NodeJS.ReadableStream & { isTTY?: boolean; setRawMode?: (on: boolean) => unknown } = process.stdin,
  output: { write: (text: string) => unknown } = process.stdout,
): Promise<string> {
  if (!input.isTTY || !input.setRawMode) {
    return Promise.reject(new Error("this command asks for the connection string at a hidden prompt, which needs a real terminal: run it in PowerShell (or another terminal), not through a pipe, a redirect or a tool"));
  }
  const setRawMode = input.setRawMode.bind(input);
  return new Promise((resolve, reject) => {
    let typed: string[] = [];
    const finish = (settle: () => void) => {
      input.removeListener("data", onData);
      setRawMode(false);
      (input as { pause?: () => unknown }).pause?.();
      output.write("\n");
      settle();
    };
    function onData(chunk: Buffer | string): void {
      for (const ch of String(chunk)) {
        if (ch === "\r" || ch === "\n") return finish(() => resolve(typed.join("").trim()));
        if (ch === "\u0003") return finish(() => reject(new Error("cancelled")));
        if (ch === "\u007f" || ch === "\b") typed = typed.slice(0, -1);
        else typed.push(ch);
      }
    }
    output.write(question);
    setRawMode(true);
    input.setEncoding("utf8");
    input.on("data", onData);
    input.resume();
  });
}

// What a failed hosted run may print: the error with the whole string and the password (as typed and decoded) replaced,
// because pg and URL errors can echo their input. The only place errors are rewritten, at the boundary.
export function hostedFailure(err: unknown, raw: string): string {
  const typedPassword = /^[a-z]+:\/\/[^:/@]*:(.*)@/i.exec(raw)?.[1];
  const secrets = [raw];
  if (typedPassword) {
    secrets.push(typedPassword);
    // A password that isn't valid percent-encoding is already in the list as typed.
    try { secrets.push(decodeURIComponent(typedPassword)); } catch { /* Expected: kept as typed, above. */ }
  }
  let text = failureText(err);
  for (const secret of secrets.filter(Boolean)) text = text.replaceAll(secret, "[hidden]");
  return text;
}

function failureText(err: unknown): string {
  if (err instanceof AggregateError) return [err.message, ...err.errors.map(failureText)].filter(Boolean).join("; ") || err.name;
  if (err instanceof Error) {
    const code = (err as { code?: string }).code;
    return code && !err.message.includes(code) ? `${err.message} (${code})` : err.message;
  }
  return String(err);
}

// The database refuses a write inside it, whatever the work does.
export async function inReadOnly<T>(client: pg.Client, work: (client: pg.Client) => Promise<T>): Promise<T> {
  await client.query("begin read only");
  try {
    return await work(client);
  } finally {
    await client.query("rollback");
  }
}

// edits: the admin's list edits no load has marked folded (EditRow), not all of which are missing from the files.
export type HostedState = { database: string; size: string; things: number; categories: number; words: number; running: number; edits: EditRow[] };

// A base is "there" when it has things or categories (a half-done load leaves one of them). Runs in progress are what
// private.run_status says now: every run whose status is in_progress (not finished, its clock not run out), not only today's.
export async function readHostedState(client: pg.Client, host: string): Promise<HostedState> {
  return inReadOnly(client, async (c) => {
    const ready = await c.query<{ ready: boolean }>("select to_regclass('private.list_edit') is not null as ready");
    const unready = migrationsRefusal(host, ready.rows[0].ready);
    if (unready) throw new Error(unready);
    const { rows } = await c.query<Omit<HostedState, "edits">>(`select current_database() as database, pg_size_pretty(pg_database_size(current_database())) as size,
      (select count(*) from private.thing)::int as things, (select count(*) from private.category)::int as categories,
      (select count(*) from private.dictionary_word)::int as words,
      (select count(*) from private.run_status where status = 'in_progress')::int as running`);
    return { ...rows[0], edits: await readEdits(c) };
  });
}

// The dry run: what is there, and what a load would bring. Writes nothing.
export async function hostedCheck(client: pg.Client, host: string, lists = readLists()): Promise<HostedState> {
  const state = await readHostedState(client, host);
  console.log(`HOST ${host}, database ${state.database}`);
  console.log(`SIZE ${state.size} now`);
  console.log(`BASE: ${state.things || state.categories ? `there, ${state.things} things and ${state.categories} categories` : "none yet (0 things, 0 categories)"}`);
  console.log(`DICTIONARY: ${state.words ? `there, ${state.words} words` : "none yet (0 words)"}`);
  console.log(`RUNS IN PROGRESS: ${state.running}${state.running ? " (players are mid-game now)" : ""}`);
  const unfolded = unfoldedEdits(state.edits, lists);
  console.log(`LIST EDITS NOT IN THE FILES: ${unfolded.length}${unfolded.length ? ` (${editsText(unfolded)}); a load refuses until \`npm run lists -- fold\` writes them` : ""}`);
  console.log("A LOAD WOULD BRING:");
  console.log(`  ${LISTS_DIR}: ${lists.reduce((n, l) => n + l.answers.length, 0)} answers in ${lists.length} researched lists`);
  console.log(`  ${DICTIONARY_SET}: ${readManifest().items} words`);
  return state;
}

// Supabase stops any statement after two minutes, and an import over the network can take longer: the first hosted
// load stopped there (57014; 15e, Evidence). Lifted for the load's own session only, on the human's answer (15e, answer
// 10: "Lift the limit for the loader only (Recommended)"); a stuck load is stopped with Ctrl-C.
export async function liftStatementTimeout(client: pg.Client): Promise<void> {
  await client.query("set statement_timeout = 0");
}

// Why a load is refused, or null when it may go ahead (M15 15e-1: "refuses a database that already has a base"). Any thing
// or category counts as a base, so a load that stopped part-way (the lists and the categories commit apart) is refused, never read as done.
export function hostedRefusal(host: string, state: Pick<HostedState, "things" | "categories">): string | null {
  if (state.things === 0 && state.categories === 0) return null;
  return `${host} already has a base (${state.things} things, ${state.categories} categories): 15e-1 loads an empty database only. If a load stopped part-way, the base is incomplete: stop and ask before doing anything else; nothing was written`;
}

// Why the lists-only load is refused, or null when it may go ahead (M23 23b-3): it adds the lists to a base that is
// there, and a database with none, or with half of one, is `hosted load`'s.
export function listsRefusal(host: string, state: Pick<HostedState, "things" | "categories">): string | null {
  if (state.things > 0 && state.categories > 0) return null;
  return `${host} has no whole base (${state.things} things, ${state.categories} categories): the lists-only load adds to a base that is there; \`hosted load\` loads the base and the lists together; nothing was written`;
}

// Why a hosted command stops before it reads anything: the database lacks the tables the lists' migrations make (M23
// 23a and 23b-2), which a merge to main puts there.
export function migrationsRefusal(host: string, ready: boolean): string | null {
  return ready ? null : `${host} lacks the researched lists' tables: the \`migrate\` job on main puts them there, so see why it hasn't; nothing was written`;
}

// The categories the lists-only load defines: each loaded list's own question, and the subsets of one (tool_w of
// tool), in the file's order so a subset follows its base. A list no category points at is refused.
export function listCategories(categories: CategoryDef[], lists: string[]): CategoryDef[] {
  const bases = new Set(categories.filter((c) => !isSubset(c) && lists.includes(c.key)).map((c) => c.key));
  const missing = lists.filter((key) => !bases.has(key));
  if (missing.length) throw new Error(`${CATEGORIES_FILE}: ${missing.join(", ")} have a list and no category`);
  return categories.filter((c) => bases.has(isSubset(c) ? c.of : c.key));
}

// Why a load is refused while the files lack an admin's list edits (M23 23b-2), or null when they hold them all.
export function unfoldedRefusal(unfolded: ListEdit[]): string | null {
  if (unfolded.length === 0) return null;
  return `${unfolded.length} list edits made on the site aren't in content/lists yet (${editsText(unfolded)}): a load would undo them. Run \`npm run lists -- fold\`, commit the files, then load; nothing was written`;
}

// The load into a database with no base (15e-1): the check, the dictionary's snapshot read and verified, the host's name typed, and
// only then the writes: the dictionary first (replaced in one transaction, so a re-run after a failure is safe while no base
// is there), then the base. A failure after the dictionary leaves a part-loaded base, which the next run refuses.
// The refusal comes after the name, so a wrong name is always the first thing refused.
export async function hostedLoad(client: pg.Client, host: string, ask: (question: string) => Promise<string>, lists = readLists()): Promise<void> {
  const state = await hostedCheck(client, host, lists);
  // The files must hold every strike and add an admin made on the site, or the load would bring a struck answer back.
  const refusal = unfoldedRefusal(unfoldedEdits(state.edits, lists)) ?? hostedRefusal(host, state);
  // Everything the load reads is read and checked before anything is written.
  const words = refusal ? [] : readDictionary();
  const typed = await ask(`To load into this database, type its host name (${host}), or just press Enter to stop: `);
  if (typed !== host) throw new Error(`what you typed isn't ${host}; nothing was written`);
  if (refusal) throw new Error(refusal);
  await liftStatementTimeout(client);
  await loadDictionary(client, words);
  console.log(`LOADED dictionary: ${words.length} spellings`);
  await loadAll(client);
  const { rows } = await client.query<{ size: string }>("select pg_size_pretty(pg_database_size(current_database())) as size");
  console.log(`DATABASE ${rows[0].size} now`);
}

// The lists-only load into a database that has a base (M23 23b-3; the human, 2026-11-24: "New lists-only load", and
// "Approve 23b-3"): the check, the host's name typed, then in one transaction the lists' answers and the categories that
// ask them (listCategories). No other source, category, word or day is written, and nothing is ended: no load is opened,
// so private.load_finish never runs. Running it again writes the same.
export async function hostedLoadLists(client: pg.Client, host: string, ask: (question: string) => Promise<string>, lists = readLists(),
  categories = readCategories(), snapshot = RESEARCH_SNAPSHOT): Promise<void> {
  const state = await hostedCheck(client, host, lists);
  const refusal = unfoldedRefusal(unfoldedEdits(state.edits, lists)) ?? listsRefusal(host, state);
  const defs = listCategories(categories, lists.map((l) => l.category));
  const typed = await ask(`To load the ${lists.length} researched lists into this database, type its host name (${host}), or just press Enter to stop: `);
  if (typed !== host) throw new Error(`what you typed isn't ${host}; nothing was written`);
  if (refusal) throw new Error(refusal);
  await liftStatementTimeout(client);
  await loadResearch(client, lists, snapshot, async () => {
    for (const c of defs) await defineCategory(client, c);
  });
  console.log(`DEFINED ${defs.length} categories of the lists: ${defs.map((c) => c.key).join(", ")}`);
  await analyzeBase(client);
}

async function hostedMain(what: "check" | "load" | "lists"): Promise<void> {
  let raw = "";
  try {
    raw = await readHidden("Database connection string (session mode; nothing you type shows): ");
    const target = hostedTarget(raw);
    const client = new pg.Client(hostedConfig(target));
    await client.connect();
    try {
      if (what === "check") await hostedCheck(client, target.host);
      else {
        await (what === "lists" ? hostedLoadLists : hostedLoad)(client, target.host, async (question) => {
          const lines = createInterface({ input: process.stdin, output: process.stdout });
          try {
            return (await lines.question(question)).trim();
          } finally {
            lines.close();
          }
        });
      }
    } finally {
      await client.end();
    }
  } catch (err) {
    console.error(`hosted ${what === "lists" ? "load lists" : what} failed: ${hostedFailure(err, raw)}`);
    process.exitCode = 1;
  }
}

// Game 2's word list, replaced in one transaction, so a day never sees half of it, and a failed load leaves the old list
// (M16 16d; ROADMAP, For M16). The days use whatever is loaded (16b, answer 11).
export async function loadDictionary(client: pg.Client, items: DictionaryEntry[]): Promise<void> {
  const BATCH = 5000;
  await client.query("begin");
  try {
    await client.query("delete from private.dictionary_word");
    for (let i = 0; i < items.length; i += BATCH) {
      const rows = items.slice(i, i + BATCH);
      await client.query(
        "insert into private.dictionary_word (word_key, spelling, plain, everyday) select * from unnest($1::text[], $2::text[], $3::text[], $4::boolean[])",
        [rows.map((e) => e.key), rows.map((e) => e.spelling), rows.map((e) => plainText(e.spelling)), rows.map((e) => e.everyday === true)],
      );
    }
    // What Fragments' days are drawn from (docs/milestones/M40-draft-days-on-the-site.md).
    await client.query("select private.count_substring_sets()");
    await client.query("commit");
  } catch (err) {
    await client.query("rollback");
    throw err;
  }
}

// --- researched lists (docs/milestones/M23-23a-researched-lists.md) ---
// A list in git is its own snapshot, pinned by its commit, so it has no manifest and no file outside git: the files under
// content/lists/ are what a load reads. A list becomes a root thing named by its category key, and each answer a thing
// directly under it, so judging reads it as a tree. A category on a list says `"source": "research"` and its
// own key as the root in data/categories.json.
const RESEARCH = RESEARCH_SOURCE;
const RESEARCH_SNAPSHOT = "lists"; // the label import_source keeps in source_ref; the list's own history is git's
const listsDir = join("content", LISTS_DIR);

// A thing's aliases: each name normalized (src/content/puzzle.ts), with its plural (pluralize 8.0.0, as content
// plurals were: SOURCES.md), then synonyms. The first kind an alias gets wins.
export function aliasesFor(names: string[], synonyms: string[] = []): Alias[] {
  const out = new Map<string, Alias["kind"]>();
  const add = (text: string, kind: Alias["kind"]) => {
    const alias = normalize(text);
    if (alias && !out.has(alias)) out.set(alias, kind);
  };
  for (const n of names) add(n, "name");
  for (const n of names) add(pluralize(n), "plural");
  for (const n of synonyms) add(n, "synonym");
  return [...out].map(([alias, kind]) => ({ alias, kind }));
}

export function researchItems(list: ResearchList): Item[] {
  const root: Item = { id: list.category, name: `${list.category} (researched list)`, aliases: [] };
  const answers = list.answers.map((a): Item => ({ id: researchKey(list.category, a.name), name: a.name, aliases: aliasesFor([a.name], a.aliases), kind_of: [list.category] }));
  return [root, ...answers];
}

// Every list under content/lists/, parsed as content:validate parses it, so a list that gets here is one it passes.
export function readLists(): ResearchList[] {
  if (!existsSync(listsDir)) return [];
  return readdirSync(listsDir).filter((f) => f.endsWith(".json")).sort().map((f) => {
    const { list, errors } = parseList(`${LISTS_DIR}/${f}`, readFileSync(join(listsDir, f), "utf8"), null);
    if (!list) throw new Error(errors.join("\n"));
    return list;
  });
}

// An admin's strike, add or tier change from the review page that no load has marked folded yet, with its row (M23 23b-2). The fold
// reads these (`npm run lists -- fold`), and a load marks the ones the files now hold.
export type EditRow = ListEdit & { id: string; at: string };

export async function readEdits(client: pg.Client): Promise<EditRow[]> {
  const { rows } = await client.query<{ id: string; category: string; name: string; kind: "strike" | "add" | "tier"; tier: ListTier | null; at: Date }>(
    "select id::text, category, name, kind, tier, edited_at as at from private.list_edit where folded_at is null order by list_edit.id");
  return rows.map(({ kind, tier, at, ...r }): EditRow => ({ ...r, at: at.toISOString(), ...(kind === "tier" ? { kind, tier: tier! } : { kind }) }));
}

export async function readSeen(client: pg.Client): Promise<ListSeen[]> {
  const { rows } = await client.query<{ category: string; at: Date }>("select category, seen_at as at from private.list_seen order by category");
  return rows.map((r) => ({ ...r, at: r.at.toISOString() }));
}

const editsText = (edits: ListEdit[]) => edits.map((e) => `${e.kind} ${e.category}: ${e.name}${e.kind === "tier" ? ` → ${e.tier}` : ""}`).join("; ");

// Loads the lists. Edits made on the site (private.list_edit) that the files now hold are marked folded, in the load's
// own transaction; the ones they don't yet are warned of, as a load would bring a struck answer back (the hosted load
// refuses instead: hostedLoad). Only the given lists' categories are looked at, so a load of fewer lists leaves the rest.
// inSameTransaction: what else must land with the lists or not at all (the lists-only hosted load's categories).
export async function loadResearch(client: pg.Client, lists: ResearchList[], snapshot = RESEARCH_SNAPSHOT, inSameTransaction?: () => Promise<void>): Promise<void> {
  const items = lists.flatMap(researchItems).map((item) => ({ ...item, thing_id: thingId(RESEARCH, item.id) }));
  const mine = (await readEdits(client)).filter((e) => lists.some((l) => l.category === e.category));
  const open = new Set(unfoldedEdits(mine, lists).map((e) => e.id));
  if (open.size) console.log(`UNFOLDED ${open.size} list edits aren't in the files yet (${editsText(mine.filter((e) => open.has(e.id)))}); this load undoes them. Run \`npm run lists -- fold\``);
  try {
    await client.query("begin");
    const { rows } = await client.query("select private.import_source($1, $2, $3::jsonb) as counts", [RESEARCH, snapshot, JSON.stringify(items)]);
    const folded = mine.filter((e) => !open.has(e.id)).map((e) => e.id);
    await client.query("select private.list_fold($1::bigint[])", [folded]);
    await inSameTransaction?.();
    await client.query("commit");
    if (folded.length) console.log(`FOLDED ${folded.length} list edits the files now hold`);
    console.log(`LOADED ${LISTS_DIR} (${lists.length} lists, ${snapshot}): ${JSON.stringify(rows[0].counts)}`);
  } catch (err) {
    await client.query("rollback");
    throw err;
  }
}

function readCategories(): CategoryDef[] {
  const { categories, errors } = parseCategories(CATEGORIES_FILE, readFileSync(CATEGORIES_FILE, "utf8"));
  if (!categories) throw new Error(errors.join("\n"));
  return categories;
}

async function defineCategory(client: pg.Client, c: CategoryDef): Promise<void> {
  if (isSubset(c)) await client.query("select private.define_subset($1, $2, $3, $4, $5::jsonb)", [c.key, c.name, c.of, RESEARCH, JSON.stringify({ starts_with: c.starts_with })]);
  else await client.query("select private.define_category($1, $2, $3, $4, null)", [c.key, c.name, RESEARCH, c.root]);
}

// Every category in data/categories.json, in one transaction: a root that isn't loaded fails them all. A subset follows
// its base (parseCategories checks the order).
async function defineCategories(client: pg.Client): Promise<void> {
  const categories = readCategories();
  try {
    await client.query("begin");
    for (const c of categories) await defineCategory(client, c);
    await client.query("commit");
    console.log(`DEFINED ${categories.length} categories from ${CATEGORIES_FILE}`);
  } catch (err) {
    await client.query("rollback");
    throw err;
  }
}

// Removal on load (docs/milestones/M13-13f-3-import-and-draft-tools.md, 13f-3a; human, 2026-10-27: "Build it now
// (Recommended)", "Erase it", "Erase at the next midnight (Recommended)"): `load all` opens a load, the lists
// mark what the files give, and the finish ends the owned names, facts, links and populations no file gave at the next
// midnight (Los Angeles), shows each thing the name the files give it, and erases the categories the file no longer
// lists, keeping the things themselves, players' rows and the admin's decisions (the
// baseline migration). A load a day after that midnight erases the ended rows, as a run can be finished the
// next day ("Wait one more day (Recommended)"). `load research` alone doesn't erase: it marks
// nothing (13f-3b-1). The load is its session's (the baseline):
// `load all` runs on one connection from load_begin to load_finish, holding the load lock, so a second load is refused
// while it runs, and the lock goes with the connection if the script dies.
async function beginLoad(client: pg.Client): Promise<void> {
  const { rows } = await client.query<{ erased: { aliases: number; facts: number; numbers: number } }>(
    "select private.load_begin() as erased");
  const e = rows[0].erased;
  if (e.aliases + e.facts + e.numbers > 0) {
    console.log(`ERASED what ended before yesterday: ${e.aliases} names, ${e.facts} facts and links, ${e.numbers} populations`);
  }
}

async function finishLoad(client: pg.Client): Promise<void> {
  const keys = readCategories().map((c) => c.key);
  const { rows } = await client.query<{ e: {
    at: string; aliases: number; facts: number; links: number; numbers: number; renamed: number;
    categories: string[]; kept_categories: string[];
    touched: { date: string; question: number; answer: string; changes: string[] }[];
  } }>("select private.load_finish($1::text[]) as e", [keys]);
  const e = rows[0].e;
  if (e.aliases + e.facts + e.links + e.numbers > 0) {
    console.log(`ENDING at ${e.at}, as the files no longer give them: ${e.aliases} names, ${e.facts} facts, ${e.links} links, ${e.numbers} populations`);
  }
  if (e.renamed > 0) console.log(`RENAMED ${e.renamed} things to the names the files give`);
  if (e.categories.length) console.log(`ERASED ${e.categories.length} categories: ${e.categories.join(", ")}`);
  if (e.kept_categories.length) {
    console.log(`KEPT categories the file dropped, as players' misses, the admin's additions, a day from yesterday on or an unfinished run use them: ${e.kept_categories.join(", ")}`);
  }
  // Approved days not started yet read the base as it is at their start, so the admin checks each one again on the
  // Puzzles page (human, 2026-10-28: "Name them, keep going (Recommended)").
  for (const t of e.touched) {
    console.log(`CHANGED approved day ${t.date}, question ${t.question}: host answer "${t.answer}" (${t.changes.join(", ")}); check it on the Puzzles page`);
  }
}

// The planner's statistics for the base's tables. Right after a fresh `load all` they describe empty tables until
// autovacuum catches up, and a query over the animal category ran over 10 minutes; after ANALYZE, 2.6 s (13e-5 Evidence).
async function analyzeBase(client: pg.Client): Promise<void> {
  await client.query("analyze private.thing, private.thing_source, private.thing_alias, private.fact, private.number_fact, private.category");
  console.log("ANALYZED the base's tables");
  // The database's size after each load, so the base's growth toward the plan's limit is seen on every machine
  // (human, 2026-10-27: "30 and keep track of database size", "load all prints it (Recommended)"; DECISIONS.md Log,
  // Storage: warned near 500 MB).
  const { rows } = await client.query<{ size: string }>("select pg_size_pretty(pg_database_size(current_database())) as size");
  console.log(`DATABASE ${rows[0].size}`);
}

// One category as the human reviews it: the count, random members, and flags for them to decide: too few members (13e), a
// typed form on the LDNOOBW list or Plor's (13e-2, 13e-9b), and a typed form two members share.
export async function review(client: pg.Client, key: string): Promise<void> {
  const { rows } = await client.query<{ name: string; aliases: string[] }>(`select t.name, coalesce(array_agg(a.alias order by a.alias) filter (where a.alias is not null), '{}') as aliases
    from private.category_members($1) m join private.thing t on t.id = m
    left join private.thing_alias a on a.thing_id = m and a.removed_at is null group by t.id, t.name order by random()`, [key]);
  if (rows.length === 0) throw new Error(`category ${key} has no members (is it loaded? \`npm run base -- load all\` defines the categories)`);
  const listed = rows.flatMap((r) => r.aliases.filter(isListed).map((a) => `${r.name} ("${a}")`)).sort();
  const holders = new Map<string, string[]>();
  for (const r of rows) for (const a of r.aliases) holders.set(a, [...(holders.get(a) ?? []), r.name]);
  const shared = [...holders].filter(([, names]) => names.length > 1).map(([a, names]) => `"${a}": ${names.sort().join(" / ")}`).sort();
  const flag = (what: string, hits: string[]) => console.log(`  flag, ${what}: ${hits.length}${hits.length ? ` (${hits.join("; ")})` : ""}`);
  console.log(`REVIEW ${key}: ${rows.length} members`);
  if (rows.length < CATEGORY_MIN_MEMBERS) console.log(`  flag, fewer than ${CATEGORY_MIN_MEMBERS} members: ${rows.length}`);
  console.log(`  sample: ${rows.slice(0, BASE_REVIEW_SAMPLE).map((r) => r.name).join("; ")}`);
  flag("a typed form on the LDNOOBW list or Plor's", listed);
  flag("a typed form on two or more members", shared);
}

// `load all`'s steps on one connection: the local stack's, or (hostedLoad) the hosted database's.
export async function loadAll(client: pg.Client): Promise<void> {
  await beginLoad(client);
  await loadResearch(client, readLists());
  await defineCategories(client);
  await finishLoad(client);
  await analyzeBase(client);
}

async function onLocal(work: (client: pg.Client) => Promise<void>): Promise<void> {
  const client = await localClient();
  try {
    await work(client);
  } finally {
    await client.end();
  }
}

async function main(): Promise<void> {
  const [command, name, ...more] = process.argv.slice(2);
  if (command === "review" && name) return onLocal(async (client) => {
    for (const key of [name, ...more]) await review(client, key);
  });
  if (command === "hosted" && name === "load" && more[0] === "lists") return hostedMain("lists");
  if (command === "hosted" && (name === "check" || name === "load")) return hostedMain(name);
  if (command === "load" && name === "all") return onLocal(loadAll);
  if (command === "load" && name === RESEARCH) return onLocal((client) => loadResearch(client, readLists()));
  if (command === "fetch" && name === DICTIONARY_SET) return fetchDictionarySnapshot();
  if (command === "load" && name === DICTIONARY_SET) {
    const items = readDictionary();
    return onLocal(async (client) => {
      await loadDictionary(client, items);
      console.log(`LOADED dictionary: ${items.length} spellings`);
    });
  }
  console.error(`usage: npm run base -- fetch ${DICTIONARY_SET}\n       npm run base -- load all|${RESEARCH}|${DICTIONARY_SET}\n       npm run base -- hosted check|load\n       npm run base -- hosted load lists\n       npm run base -- review <category key>…`);
  process.exit(2);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
