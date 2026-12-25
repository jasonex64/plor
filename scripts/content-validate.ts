// Validates the researched lists under a content root (lists/, M23 23a), and its question bank (bank.json at the root, M13 13d):
// `npm run content:validate [-- <root>]` (default `content`). Prints one line per error naming the file, question and
// entry, and exits 1 on any error, or when no list is found, so a wrong root can't pass silently (M01 ticket).
// The bank's names for a list's question must be on it (23b), and the bank and the lists ask only categories listed in the
// categories file (data/categories.json from the command; a test passes its own, 13e-1 review; 13f-4c), which is checked too (13e).
// Days aren't files: they are drafted on /admin/puzzles (docs/milestones/M40-draft-days-on-the-site.md).
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { parseBank } from "../src/content/bank.ts";
import { CATEGORIES_FILE, parseCategories } from "../src/content/categories.ts";
import { LISTS_DIR, parseList } from "../src/content/list.ts";
import { normalize } from "../src/content/puzzle.ts";

// Every file (not directory) under `root`, relative to it, with "/" separators, sorted so output is stable.
// Throws if `root` is missing.
function listFiles(root: string): string[] {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile())
    .map((d) => relative(root, join(d.parentPath, d.name)).replaceAll("\\", "/"))
    .sort();
}

const BANK = "bank.json";

const isList = (p: string) => p.startsWith(`${LISTS_DIR}/`) && p.endsWith(".json");

export function validateRoot(root: string, categoriesFile: string): { files: number; errors: string[] } {
  const all = listFiles(root);
  const lists = all.filter(isList);
  // Anything else under the root is an error, so a mistyped file name can't drop a list while CONTENT OK prints (M02 2f, B9).
  const errors = all.filter((p) => p !== BANK && !isList(p)).map((p) => `${p}: every file under the content root must be the bank or a list (${LISTS_DIR}/<category>.json)`);
  if (lists.length === 0) return { files: 0, errors: [...errors, `${root}: no lists found`] };
  const { categories, errors: categoryErrors } = parseCategories(categoriesFile, readFileSync(categoriesFile, "utf8"));
  errors.push(...categoryErrors);
  const keys = categories && { file: categoriesFile, keys: new Set(categories.map((c) => c.key)) };
  // Each good list's typed forms by its category, for the bank's check below (M23 23b).
  const typed = new Map<string, { file: string; forms: Set<string> }>();
  for (const file of lists) {
    const { list, errors: listErrors } = parseList(file, readFileSync(join(root, file), "utf8"), keys);
    errors.push(...listErrors);
    if (list) typed.set(list.category, { file, forms: new Set(list.answers.flatMap((a) => [a.name, ...a.aliases].map(normalize))) });
  }
  if (all.includes(BANK)) {
    const { bank, errors: bankErrors } = parseBank(BANK, readFileSync(join(root, BANK), "utf8"));
    errors.push(...bankErrors);
    if (bank && categories) {
      for (const q of bank.questions) if (!keys!.keys.has(q.category)) errors.push(`${BANK} question "${q.id}": category "${q.category}" is not in ${categoriesFile}`);
    }
    // A researched question's own names are all on its list, by name: a thing ID there is another source's (M23 23b).
    for (const q of bank?.questions ?? []) {
      const list = typed.get(q.category);
      if (!list) continue;
      for (const name of [...q.host_bank, ...q.uncommon]) {
        if (name.startsWith("#")) errors.push(`${BANK} question "${q.id}": "${name}" is a thing ID, but ${list.file} is a researched list: name the answer`);
        else if (!list.forms.has(normalize(name))) errors.push(`${BANK} question "${q.id}": "${name}" is not on ${list.file}`);
      }
    }
  }
  return { files: lists.length, errors };
}

function main() {
  const root = process.argv[2] ?? "content";
  const { files, errors } = validateRoot(root, CATEGORIES_FILE);
  for (const line of errors) console.error(line);
  if (errors.length) {
    console.error(`CONTENT INVALID ${root}: ${errors.length} error(s) in ${files} file(s)`);
    process.exitCode = 1;
  } else {
    console.log(`CONTENT OK ${root}: ${files} file(s)`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
