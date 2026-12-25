// A day of Fragments drafted, changed and approved on /admin/puzzles (docs/milestones/M16-16c-a-day-of-game-2.md, 16c-2;
// M40-draft-days-on-the-site.md): one round's letters and the bonus letter drawn again, approved, changed again and discarded. Its letters
// are made up (src/test/substring-sets.ts), as no dictionary is loaded on CI.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { dayText } from "../src/app/day-text";
import { SUBSTRINGS } from "../src/platform/game";
import { addSets, removeSets } from "../src/test/substring-sets";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let added: string[] = [];
let ahead = "";
const clear = () => DB.query("delete from private.puzzle where game_id = 'substrings' and (puzzle_date = $1::date or content ? 'filled')", [ahead]);

test.beforeAll(async () => {
  ahead = (await DB.query<{ d: string }>("select (private.today() + 5)::text as d")).rows[0].d;
  added = await addSets(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await clear();
  await removeSets(DB, added);
  await DB.end();
});

test("an admin drafts a day of Fragments, draws parts of it again and approves it", { tag: "@visual" }, async ({ page }, info) => {
  await clear();
  const name = `gt${info.project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
  await page.goto("/admin/puzzles");
  const button = page.getByRole("navigation", { name: "Days" }).getByRole("button", { name: new RegExp(`^${dayText(ahead)}`) });
  await button.click();
  const day = page.getByRole("region", { name: `${SUBSTRINGS.name} day` }).getByRole("group", { name: dayText(ahead) });
  await expect(day.getByText("Nothing here yet.")).toBeVisible();

  await day.getByRole("button", { name: "Draft", exact: true }).click();
  await expect(day.getByText("Draft, waiting for approval.")).toBeVisible();
  await expect(button).toHaveText(/Fragments Draft/);
  const rows = day.getByRole("list", { name: "Letters" }).first().getByRole("listitem");
  await expect(rows).toHaveCount(7);
  const letters = () => rows.locator("b").allInnerTexts();
  const bonus = day.getByText(/^Bonus letter [a-z]$/);
  const first = await letters();
  await expect(rows.nth(3)).toContainText(/\d+ words, \d+ everyday/);

  // One round's letters, then the bonus letter: nothing else changes.
  await day.getByRole("button", { name: `Draw ${first[3]} again` }).click();
  await expect(rows.nth(3).locator("b")).not.toHaveText(first[3]);
  const second = await letters();
  expect(second.toSpliced(3, 1)).toEqual(first.toSpliced(3, 1));
  const was = await bonus.innerText();
  await day.getByRole("button", { name: "Draw the bonus letter again" }).click();
  await expect(bonus).not.toHaveText(was);
  expect(await letters()).toEqual(second);
  const chosen = await bonus.innerText();

  await day.getByRole("button", { name: "Approve", exact: true }).click();
  await expect(day.getByRole("status")).toHaveText("Approved. Players get it at midnight Pacific.");
  await expect(button).toHaveText(/Fragments Approved/);
  const stored = async () => (await DB.query("select content -> 'rounds' as rounds, 'Bonus letter ' || (content ->> 'bonus_letter') as bonus from private.puzzle where game_id = 'substrings' and puzzle_date = $1::date", [ahead])).rows;
  expect(await stored()).toEqual([{ rounds: second, bonus: chosen }]);

  // An approved day can be changed: players keep the approved one until it is approved again, and Discard goes back to it.
  await day.getByRole("button", { name: "Change", exact: true }).click();
  await day.getByRole("button", { name: `Draw ${second[0]} again` }).click();
  await expect(day.getByText("Approved, and changed since. Players get the approved one until you approve this.")).toBeVisible();
  await expect(rows.first().locator("b")).not.toHaveText(second[0]);
  await expect(day.getByRole("heading", { name: "The approved day" })).toBeVisible();
  await day.getByRole("button", { name: "Discard" }).click();
  await expect(day.getByText("Approved. You can change it until its day starts.")).toBeVisible();
  expect(await letters()).toEqual(second);
  expect(await stored()).toEqual([{ rounds: second, bonus: chosen }]);
});
