// data/categories.json's shape (src/content/categories.ts; M13 13e): disk input, and define_category replaces a key
// it's given again, so a key listed twice must be refused before it reaches the database.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES_FILE, parseCategories } from "./categories";

const bed = { key: "bed", name: "kind of bed", source: "research", root: "bed" };
const errorsOf = (categories: object[]) => parseCategories("c.json", JSON.stringify(categories)).errors;

describe("parseCategories", () => {
  it("parses the repo's own file", () => {
    expect(parseCategories(CATEGORIES_FILE, readFileSync(CATEGORIES_FILE, "utf8")).errors).toEqual([]);
  });

  it("parses a researched list and a letter subset of it, and lists every problem in a broken file", () => {
    expect(errorsOf([bed, { key: "bed_b", name: "bed starting with B", of: "bed", starts_with: "b" }])).toEqual([]);
    expect(errorsOf([{ ...bed, key: "Bad Key", root: "Bad Key" }, { ...bed, root: "Q42177" }, { ...bed, extra: 1 }])).toEqual([
      'c.json category 1: "key" must be a category key (lower-case letters and _)',
      'c.json category 2: "root" must be its own key',
      'c.json category 3: unknown field "extra"',
      'c.json: category "bed" is listed twice',
    ]);
  });

  // The old imported answers are gone (M41): a category on one of their sources can't come back by a line in the file.
  it.each(["wikidata", "oewn", "usda"])("refuses a category on the old source %s", (source) => {
    expect(errorsOf([{ ...bed, source }])).toEqual(['c.json category 1: "source" must be "research"']);
  });

  it("refuses a subset with no base before it, no letter, or anything but one lower-case letter", () => {
    const sub = { name: "s", of: "bed" };
    expect(errorsOf([{ ...sub, key: "early", starts_with: "a" }, bed, { ...sub, key: "none" }, { ...sub, key: "upper", starts_with: "D" }, { ...sub, key: "of_sub", of: "early", starts_with: "a" }])).toEqual([
      'c.json category 1: "of" must be a base category listed before it',
      'c.json category 3: missing "starts_with"',
      'c.json category 4: "starts_with" must be one letter, a to z',
      'c.json category 5: "of" must be a base category listed before it',
    ]);
  });
});
