// A day of Tilt drawn and approved on /admin/puzzles (docs/milestones/M28-letter-values.md, 28a), and the next day's slot after it.
// Its words are made up, as no dictionary is loaded on CI; no English word starts with zq.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { dayText, shiftDay } from "../src/app/day-text";
import { LETTER_VALUES } from "../src/platform/game";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// Only this test's own days: a word of theirs starts with zq.
const clear = () => DB.query("delete from private.puzzle where game_id = $1 and content ->> 'clue' like 'zq%'", [LETTER_VALUES.id]);
let tomorrow = "";

test.beforeAll(async () => {
  tomorrow = (await DB.query<{ d: string }>("select (private.today() + 1)::text as d")).rows[0].d;
  await clear();
  await DB.query(`insert into private.dictionary_word (word_key, spelling, plain, everyday)
    select w, w, w, true from (
      select distinct 'zq' || substr(translate(md5(n::text), '0123456789', 'ghijklmnop'), 1, 3 + n % 6) as w from generate_series(1, 6000) n
    ) made on conflict do nothing`);
});

test.afterAll(async () => {
  await clear();
  await DB.query("delete from private.dictionary_word where word_key like 'zq%'");
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

test("an admin draws a day, sees its values only on a tap, and approves it", { tag: "@visual" }, async ({ page }, info) => {
  await clear();
  const name = `lv${info.project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
  await page.goto("/admin/puzzles");

  const days = page.getByRole("navigation", { name: "Days" });
  const pick = (date: string) => days.getByRole("button", { name: dayText(date) }).click();
  await pick(tomorrow);
  const day = page.getByRole("region", { name: `${LETTER_VALUES.name} day` }).getByRole("group", { name: dayText(tomorrow) });
  await expect(day.getByText("Nothing drawn yet.")).toBeVisible();
  await expect(day.getByRole("button", { name: "Approve day" })).toHaveCount(0);

  await day.getByRole("button", { name: "Draw", exact: true }).click();
  await expect(day.getByText("Drawn, waiting for approval.")).toBeVisible();
  await expect(day.getByText(/^\d[\d,]* everyday words work\.$/)).toBeVisible();
  await expect(day.getByRole("list", { name: "Given letters" }).getByRole("listitem")).toHaveCount(3);
  const values = day.getByRole("list", { name: "Every letter's value" });
  await expect(values).toHaveCount(0);
  await day.getByText("Every letter's value (a spoiler)").click();
  await expect(values.getByRole("listitem")).toHaveCount(26);

  const word = await day.getByText(/^zq[a-z]+ = \d+$/).innerText();
  await day.getByRole("button", { name: "Approve day" }).click();
  await expect(day.getByRole("status")).toHaveText("Approved.");
  await expect(day.getByText(word)).toBeVisible();
  await expect(values).toHaveCount(0);
  const { rows } = await DB.query("select format('%s = %s', content ->> 'clue', content ->> 'target') as word, content ? 'values' as leaks from private.puzzle where game_id = $1 and puzzle_date = $2::date", [LETTER_VALUES.id, tomorrow]);
  expect(rows).toEqual([{ word, leaks: false }]);

  // The next day without one is in the row now, ready to be drawn.
  await pick(shiftDay(tomorrow, 1));
  await expect(page.getByRole("region", { name: `${LETTER_VALUES.name} day` }).getByText("Nothing drawn yet.")).toBeVisible();
});
