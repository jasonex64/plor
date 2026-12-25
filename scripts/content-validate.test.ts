// content:validate (scripts/content-validate.ts) on a temporary content root: a valid list, then what it refuses (M01: one case per rule).
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { validateRoot } from "./content-validate.ts";

const roots: string[] = [];
afterAll(() => roots.forEach((r) => rmSync(r, { recursive: true, force: true })));

// The categories the day asks, in a file of this test's own (13f-4c: not the repo's data/categories.json).
const CATS = join(mkdtempSync(join(tmpdir(), "plor-categories-")), "categories.json");
roots.push(join(CATS, ".."));
writeFileSync(CATS, JSON.stringify(["animal", "fruit", "color", "country", "metal", "sport", "body_part"].map((key, i) => ({ key, name: key, source: "wikidata", root: `Q${i + 1}` }))));

// A content root holding the given files.
function root(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "plor-content-"));
  roots.push(dir);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(join(dir, path, ".."), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
  return dir;
}

const LIST = "lists/animal.json";
const list = () => ({
  format: 1,
  category: "animal",
  passes: 1,
  borderline_seen: null as string | null,
  answers: [
    { name: "King Bed", aliases: ["king", "king size"], tier: "common" },
    { name: "Tempur-Pedic", aliases: ["tempurpedic"], tier: "rare", brand: true },
    { name: "flower bed", aliases: [], tier: "rare", borderline: true },
  ],
});

describe("content:validate on the content root", () => {
  it("refuses a root with no list, a stray file, and a day, which is drafted on the site", () => {
    expect(validateRoot(root({}), CATS).errors).toEqual([expect.stringMatching(/no lists found$/)]);
    const others = ["lists/bread.jsno", "offbeat/2026-11-03.json", "substrings/2026-11-03.json"];
    expect(validateRoot(root({ [LIST]: JSON.stringify(list()), ...Object.fromEntries(others.map((f) => [f, "{}"])) }), CATS)).toEqual({
      files: 1,
      errors: others.map((f) => `${f}: every file under the content root must be the bank or a list (lists/<category>.json)`),
    });
  });
});

// M13 13d: the question bank at the root.
describe("content:validate with the bank", () => {
  it("checks bank.json at the root, and doesn't count it as a list", () => {
    const good = { format: 1, questions: [] };
    expect(validateRoot(root({ [LIST]: JSON.stringify(list()), "bank.json": JSON.stringify(good) }), CATS)).toEqual({ files: 1, errors: [] });
    expect(validateRoot(root({ [LIST]: JSON.stringify(list()), "bank.json": JSON.stringify({ ...good, format: 2 }) }), CATS).errors).toContain('bank.json: "format" must be 1');
  });

  // M13 13e: the bank asks only categories in data/categories.json.
  it("refuses a bank question asking a category not in data/categories.json", () => {
    const q = { id: "name-a-x", prompt: "Name a thing", category: "animal", host_bank: ["King Bed", "king size", "tempurpedic"], uncommon: [] };
    const withBank = (questions: object[]) => validateRoot(root({ [LIST]: JSON.stringify(list()), "bank.json": JSON.stringify({ format: 1, questions }) }), CATS).errors;
    expect(withBank([q])).toEqual([]);
    expect(withBank([{ ...q, category: "no_such_category" }])).toEqual([`bank.json question "name-a-x": category "no_such_category" is not in ${CATS}`]);
  });
});

// M23 23a: an everyday question's researched list, content/lists/<category>.json. One case per refusal; a typed form is
// compared after normalize, and a name is itself a typed form.
describe("content:validate on researched lists", () => {
  const withList = (value: unknown, file = LIST) => validateRoot(root({ [file]: typeof value === "string" ? value : JSON.stringify(value) }), CATS);

  it("passes a valid list and counts it", () => {
    expect(withList(list())).toEqual({ files: 1, errors: [] });
  });

  // M23 23b: a researched question's own names in the bank are all on its list (23a's review: the cake question still
  // named brownie, cookie and waffle).
  it("refuses a bank name that isn't on its question's researched list, and a thing ID there", () => {
    const q = { id: "name-a-x", prompt: "Name a thing", category: "animal", host_bank: ["King Bed", "king size", "tempurpedic"], uncommon: ["FLOWER  bed"] };
    const withBank = (question: object) => validateRoot(root({ [LIST]: JSON.stringify(list()), "bank.json": JSON.stringify({ format: 1, questions: [question] }) }), CATS).errors;
    expect(withBank(q)).toEqual([]);
    expect(withBank({ ...q, uncommon: ["cookie"] })).toEqual([`bank.json question "name-a-x": "cookie" is not on ${LIST}`]);
    expect(withBank({ ...q, host_bank: [...q.host_bank, "#b09d10e2-458c-557b-9e66-92836482b320"] })).toEqual([
      `bank.json question "name-a-x": "#b09d10e2-458c-557b-9e66-92836482b320" is a thing ID, but ${LIST} is a researched list: name the answer`,
    ]);
  });

  it("refuses two answers sharing a typed form after normalization, a name being one", () => {
    const l = list();
    l.answers[2].aliases = ["KING!"];
    expect(withList(l).errors).toEqual([`${LIST}: "king" is typed for both "King Bed" and "flower bed"`]);
    l.answers[2].aliases = [];
    l.answers[2].name = "king  bed";
    expect(withList(l).errors).toEqual([`${LIST}: "king bed" is typed for both "King Bed" and "king  bed"`]);
  });

  it("refuses an empty name, an alias or name with no typed form, and an unknown tier", () => {
    const l = list();
    l.answers[0].name = "  ";
    l.answers[1].aliases = ["..."];
    l.answers[2].tier = "first10";
    expect(withList(l).errors).toEqual([
      `${LIST} answer 1: "name" must be a non-empty string`,
      `${LIST} answer 2: alias "..." has no letters or digits to type`,
      `${LIST} answer 3: "tier" must be "common", "uncommon" or "rare"`,
    ]);
  });

  it("refuses a category not in the categories file, and one that isn't the file's name", () => {
    expect(withList({ ...list(), category: "no_such_category" }, "lists/no_such_category.json").errors).toEqual([
      `lists/no_such_category.json: category "no_such_category" is not in ${CATS}`,
    ]);
    expect(withList({ ...list(), category: "fruit" }).errors).toEqual([`${LIST}: "category" is "fruit", but the path must be lists/fruit.json`]);
  });

  it("refuses fields of the wrong shape, an unknown one, and a file that isn't JSON", () => {
    const l = { ...list(), format: 2, passes: 3, borderline_seen: "2026-02-30", extra: 1 } as Record<string, unknown>;
    expect(withList(l).errors).toEqual([
      `${LIST}: unknown field "extra"`,
      `${LIST}: "format" must be 1`,
      `${LIST}: "passes" must be 0, 1 or 2`,
      `${LIST}: "borderline_seen" must be null or a real date, YYYY-MM-DD`,
    ]);
    expect(withList("{ nope").errors).toEqual([expect.stringMatching(/^lists\/animal\.json: not valid JSON/)]);
  });
});

