// The categories (docs/milestones/M13-13e-growing-the-categories.md): data/categories.json lists every category the
// answer database defines: a researched list (content/lists/<key>.json, M23 23a) with its own key as the root, or a subset, the
// answers of a category listed before it that start with a letter (13e-4a). `npm run base -- load all` defines them;
// content:validate refuses a bank question asking one not listed. Pure and relative-imported, as both scripts use it.
import { CATEGORY_KEY, checkKeys, isObject, isText } from "./puzzle.ts";

export type BaseCategory = { key: string; name: string; source: "research"; root: string };
export type Subset = { key: string; name: string; of: string; starts_with: string };
export type CategoryDef = BaseCategory | Subset;

export const CATEGORIES_FILE = "data/categories.json";

export function isSubset(c: CategoryDef): c is Subset {
  return "of" in c;
}

// The file's shape, every error naming where. Keys are unique; a subset's base is a base category listed before it.
export function parseCategories(file: string, text: string): { categories: CategoryDef[] | null; errors: string[] } {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (err) {
    return { categories: null, errors: [`${file}: not valid JSON (${(err as Error).message})`] };
  }
  if (!Array.isArray(data)) return { categories: null, errors: [`${file}: must be a list of categories`] };
  const errors: string[] = [];
  const bases = new Set<unknown>();
  data.forEach((v, i) => {
    const where = `${file} category ${i + 1}`;
    if (!isObject(v)) return errors.push(`${where}: must be an object`);
    if ("key" in v && !(typeof v.key === "string" && CATEGORY_KEY.test(v.key))) errors.push(`${where}: "key" must be a category key (lower-case letters and _)`);
    if ("name" in v && !isText(v.name)) errors.push(`${where}: "name" must be text`);
    if (!("of" in v)) {
      checkKeys(errors, where, v, ["key", "name", "source", "root"]);
      if ("source" in v && v.source !== "research") errors.push(`${where}: "source" must be "research"`);
      if ("root" in v && v.root !== v.key) errors.push(`${where}: "root" must be its own key`);
      bases.add(v.key);
      return;
    }
    checkKeys(errors, where, v, ["key", "name", "of", "starts_with"]);
    if (!bases.has(v.of)) errors.push(`${where}: "of" must be a base category listed before it`);
    if ("starts_with" in v && !(typeof v.starts_with === "string" && /^[a-z]$/.test(v.starts_with))) errors.push(`${where}: "starts_with" must be one letter, a to z`);
  });
  const keys = data.map((v) => (isObject(v) ? v.key : undefined));
  for (const key of new Set(keys.filter((k, i) => k !== undefined && keys.indexOf(k) !== i))) errors.push(`${file}: category "${key}" is listed twice`);
  return errors.length ? { categories: null, errors } : { categories: data as CategoryDef[], errors: [] };
}
