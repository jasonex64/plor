// The admin's page of live games (docs/milestones/M33-33d-live-games-admin.md): an admin adds what a player wrote, reworded,
// edits and removes a category, adds, edits and removes a clipping, and is told what is wrong with one; a player who isn't
// an admin sees the refusal. Everything it adds is its own and removed at the end.
import { expect, test, type Locator } from "@playwright/test";
import { Pool } from "pg";
import { localStack } from "../scripts/slot.ts";
import { RUN, signInAndPick } from "./players";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const EMAILS = `${RUN}-%@example.test`;

test.afterEach(async () => {
  await DB.query("delete from private.live_category where text like $1", [`${RUN}%`]);
  await DB.query("delete from private.live_suggestion where key like $1", [`${RUN}%`]);
  await DB.query("delete from private.planted_clipping where head like $1", [`${RUN}%`]);
  await DB.query("delete from private.base_log where action = 'live' and actor in (select 'admin:' || id from auth.users where email like $1)", [EMAILS]);
  await DB.query("delete from auth.users where email like $1", [EMAILS]);
});
test.afterAll(() => DB.end());

// In sight, and not under the phone's top bar, which toBeInViewport doesn't notice.
async function expectSeen(told: Locator) {
  await expect(told).toBeInViewport();
  const covered = (el: Element) => {
    const { left, top, width, height } = el.getBoundingClientRect();
    return !el.contains(document.elementFromPoint(left + width / 2, top + height / 2));
  };
  await expect.poll(() => told.evaluate(covered)).toBe(false);
}

test("an admin changes what the live games are played with; a player can't", { tag: "@visual" }, async ({ page, browser }) => {
  // One of players' suggestions, as a match keeps them.
  await DB.query("select private.keep_live_suggestions($1, $1)", [[`${RUN} snak`]]);
  await page.goto("/");
  await signInAndPick(page, "lga");
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-lga@example.test`]);
  await page.goto("/admin/live");
  await expect(page.getByRole("heading", { level: 2, name: "Live games" })).toBeVisible();

  // Biggest Fan: what a player wrote, added in better words, leaves the list and is a category.
  const written = page.getByRole("region", { name: "Written by players" });
  await written.getByRole("button", { name: `Reword ${RUN} snak` }).click();
  await written.getByRole("textbox").fill(`${RUN} snacks`);
  await written.getByRole("button", { name: "Add", exact: true }).click();
  await expect(written.getByRole("row", { name: `${RUN} snak` })).toHaveCount(0);
  const categories = page.getByRole("region", { name: "Categories" });
  await categories.getByRole("button", { name: `Edit ${RUN} snacks` }).click();
  await categories.getByRole("textbox", { name: `Another wording for ${RUN} snacks` }).fill(`${RUN} sweets`);
  await categories.getByRole("button", { name: "Save" }).click();
  const row = categories.getByRole("row", { name: `${RUN} sweets` });
  await expect(row).toBeVisible();
  // One there already is refused, and says so.
  await categories.getByRole("textbox", { name: "Add a category" }).fill("pizza toppings");
  await categories.getByRole("button", { name: "Add", exact: true }).click();
  await expectSeen(page.getByRole("alert").filter({ hasText: "There's already one like that." }));
  // What was wrong goes when the other game is looked at.
  await page.getByText("Planted", { exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "There's already one like that." })).toHaveCount(0);
  await page.getByText("Biggest Fan", { exact: true }).click();
  // Remove asks first.
  await row.getByRole("button", { name: /^Remove/ }).click();
  await row.getByRole("button", { name: /^Cancel/ }).click();
  await row.getByRole("button", { name: /^Remove/ }).click();
  await row.getByRole("button", { name: /^Yes, remove/ }).click();
  await expect(row).toHaveCount(0);

  // Planted: a story without its gaps is refused and stays in its form; put right, it is the first in the list.
  await page.getByText("Planted", { exact: true }).click();
  const clippings = page.getByRole("region", { name: "Clippings" });
  await expect(clippings).toBeVisible();
  await clippings.getByRole("button", { name: "New clipping" }).click();
  const form = clippings.getByRole("form", { name: "New clipping" });
  await form.getByRole("textbox", { name: "Headline" }).fill(`${RUN} goat wins`);
  await form.getByRole("textbox", { name: "Story" }).fill("A goat won. {A} It ate the prize.");
  await form.getByRole("button", { name: "Save" }).click();
  await expectSeen(page.getByRole("alert").filter({ hasText: "{A}, {B} and {C}" }));
  await form.getByRole("textbox", { name: "Story" }).fill("A goat won. {A} It ate the prize. {B} Then the ribbon. {C} It slept well.");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form).toHaveCount(0);
  await expect(clippings.getByRole("listitem").first()).toContainText("A goat won. A It ate the prize. B Then the ribbon. C It slept well.");
  await clippings.getByRole("button", { name: `Edit ${RUN} goat wins` }).click();
  await clippings.getByRole("textbox", { name: "Headline" }).fill(`${RUN} goat loses`);
  await clippings.getByRole("button", { name: "Save" }).click();
  await clippings.getByRole("textbox", { name: "Find a clipping" }).fill("goat LOSES");
  await expect(clippings.getByRole("listitem")).toHaveCount(1);
  await clippings.getByRole("button", { name: /^Remove/ }).click();
  await clippings.getByRole("button", { name: /^Yes, remove/ }).click();
  await expect(clippings.getByText("No clipping has that in it.")).toBeVisible();
  // No sideways scroll.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  const other = await (await browser.newContext()).newPage();
  await other.goto("/");
  await signInAndPick(other, "lgb");
  await other.goto("/admin/live");
  await expect(other.getByRole("alert").filter({ hasText: /admin/i })).toBeVisible();
  await expect(other.getByRole("region", { name: "Clippings" })).toHaveCount(0);
});
