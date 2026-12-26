// The week drafted and approved at once on /admin/puzzles, and a missed day that filled itself (docs/milestones/
// M40-draft-days-on-the-site.md): opening Today with nothing approved gives every game a puzzle; Draft the week fills the seven days
// after it, and Approve the week saves them all. The words, letters and lists the stack lacks are added and taken out again.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { GAMES } from "../src/platform/game";
import { ensureResearched, removeResearched } from "../src/test/research-lists";
import { addSets, removeSets } from "../src/test/substring-sets";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let added: string[] = [];
let loaded: string[] = [];
const clear = () => DB.query("delete from private.puzzle where puzzle_date between private.today() and private.today() + 7");

test.beforeAll(async () => {
  const { rows } = await DB.query("select game_id from private.puzzle where puzzle_date between private.today() and private.today() + 7");
  if (rows.length > 0) throw new Error("today and the next seven days must be free: this test makes its own");
  loaded = await ensureResearched(localStack().databaseUrl, ["bread", "soup", "tool", "pasta", "hat", "cake"]);
  added = await addSets(DB);
  await DB.query(`insert into private.dictionary_word (word_key, spelling, plain, everyday)
    select w, w, w, true from (
      select distinct 'zq' || substr(translate(md5(n::text), '0123456789', 'ghijklmnop'), 1, 3 + n % 6) as w from generate_series(1, 6000) n
    ) made on conflict do nothing`);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await clear();
  await DB.query("delete from private.dictionary_word where word_key like 'zq%'");
  await removeSets(DB, added);
  await removeResearched(DB, loaded);
  await DB.end();
});

test("a missed day has filled itself, and an admin drafts and approves the week after it", { tag: "@visual" }, async ({ page }, info) => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await clear();
  const name = `wk${info.project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  for (const game of GAMES) await expect(page.getByRole("region", { name: game.name, exact: true }).getByRole("button").or(page.getByRole("region", { name: game.name, exact: true }).getByRole("link")).first()).toBeVisible();
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);

  await page.goto("/admin/puzzles");
  const days = page.getByRole("navigation", { name: "Days" }).getByRole("button");
  await expect(days).toHaveCount(8);
  await expect(days.first()).toHaveText(/today.*Speed Dial Filled.*Fragments Filled.*Tilt Filled/);
  await expect(days.getByText("Empty")).toHaveCount(21);

  await page.getByRole("button", { name: "Draft the week" }).click();
  await expect(days.getByText("Draft", { exact: true })).toHaveCount(21);
  await expect(page.getByText("21 not approved yet. They're only on this page: leave first and they're lost.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Draft the week" })).toBeDisabled();
  expect((await DB.query("select count(*)::int as n from private.puzzle where puzzle_date > private.today() and puzzle_date <= private.today() + 7")).rows[0].n).toBe(0);

  // One day on its own, then the rest.
  await page.getByRole("button", { name: "Approve this day" }).click();
  await expect(page.getByText("3 puzzles approved.")).toBeVisible();
  await page.getByRole("button", { name: "Approve the week" }).click();
  await expect(page.getByText("18 puzzles approved.")).toBeVisible();
  await expect(days.getByText("Approved", { exact: true })).toHaveCount(21);
  const { rows } = await DB.query("select game_id, count(*)::int as n, bool_or(content ? 'filled') as filled from private.puzzle where puzzle_date > private.today() and puzzle_date <= private.today() + 7 group by game_id order by game_id");
  expect(rows).toEqual(["letter-values", "offbeat", "substrings"].map((game_id) => ({ game_id, n: 7, filled: false })));
  // Nothing is left to lose.
  page.on("dialog", () => {
    throw new Error("the page asked before leaving, with nothing to lose");
  });
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Friends" }).click();
  await expect(page).not.toHaveURL(/\/admin\/puzzles$/);
});
