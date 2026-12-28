// A box that only goes to one place is itself what is pressed (src/app/cover.tsx; the human, 2026-12-27: "u should probably
// just go there by clicking anywhere on that entire row, so the button doesnt even need to exist").
import { randomUUID } from "node:crypto";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "../src/platform/game";
import { RUN, openCard, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

// The cards and rows whose one control is a link that leaves part of them dead: the thing this file is here to stop.
const deadBoxes = (within: Locator) =>
  within.evaluate((root) =>
    [...root.querySelectorAll("section, li, dialog div")].flatMap((box) => {
      const controls = [...box.querySelectorAll<HTMLElement>("a, button, input, select, textarea, summary")].filter((c) => c.checkVisibility());
      const [link] = controls;
      if (controls.length !== 1 || link.tagName !== "A") return [];
      const [outer, inner] = [box.getBoundingClientRect(), link.getBoundingClientRect()];
      const covered = inner.width >= outer.width - 1 && inner.height >= outer.height - 1;
      return covered ? [] : [`${box.getAttribute("aria-label") ?? box.textContent?.slice(0, 40)}: ${link.textContent}`];
    }),
  );

// Pressed 6px in from its left edge, beside its words and not on them, wherever the page's columns end up once it has loaded.
async function pressEdge(page: Page, box: Locator, url: string) {
  await box.click({ position: { x: 6, y: 40 } });
  await expect(page).toHaveURL(url);
}

test("a card with one place to go opens it wherever it is pressed", { tag: "@visual" }, async ({ page }, { project }) => {
  await page.goto("/");
  await signInAndPick(page, `cv${project.name[0]}`);
  for (const game of [GAME, SUBSTRINGS, LETTER_VALUES]) {
    await page.goto("/me");
    const card = page.getByRole("region", { name: game.name, exact: true });
    await expect(card.getByRole("link")).toHaveCount(1);
    expect(await deadBoxes(card.locator(".."))).toEqual([]);
    await pressEdge(page, card, game.path);
  }
  // Today's card is there only on a day with a puzzle, so the week's stands for both.
  await page.goto("/missions");
  const week = page.getByRole("region", { name: "This week", exact: true });
  await expect(week).toBeVisible();
  expect(await deadBoxes(page.getByRole("main"))).toEqual([]);
  await pressEdge(page, week, "/live");

  // The keyboard meets each card once, and Enter opens it.
  await page.goto("/me");
  const card = page.getByRole("region", { name: SUBSTRINGS.name, exact: true });
  const link = card.getByRole("link", { name: `Open ${SUBSTRINGS.name}` });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(SUBSTRINGS.path);
});

test("a live game's row plays wherever it is pressed, and How to play still explains it", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/live");
  const row = page.getByRole("region", { name: "Planted", exact: true });
  await row.getByRole("button", { name: "How to play" }).click();
  await expect(row.getByRole("dialog")).toBeVisible();
  await row.getByRole("dialog").getByRole("button", { name: "Next" }).click();
  await expect(page).toHaveURL("/live");
  await row.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect(row.getByRole("link")).toHaveCount(1);
  await pressEdge(page, row, "/live/planted");
});

test("what else a row holds stays its own: a friend's star and menu, a framed row that lights and opens", { tag: "@visual" }, async ({ page }, { project }) => {
  const name = `co${project.name[0]}`;
  await page.goto("/");
  await signInAndPick(page, name);
  const { rows } = await DB.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
  // Two friends who never sign in, so one's row is under the other's; both wear a frame.
  for (const friend of [`${name}a`, `${name}b`]) {
    const id = randomUUID();
    await DB.query("insert into auth.users (id, email) values ($1, $2)", [id, `${RUN}-${friend}@example.test`]);
    await DB.query("insert into private.profile (user_id, username) values ($1, $2)", [id, `${friend}${RUN}`]);
    await DB.query("insert into private.dabloon_purchase (user_id, frame, price) values ($1, 'botanical', 1)", [id]);
    await DB.query("update private.profile set frame = 'botanical' where user_id = $1", [id]);
    await DB.query("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [rows[0].id, id]);
  }
  await page.goto("/friends");
  await openCard(page, "Your friends");
  const row = page.getByRole("region", { name: "Your friends" }).getByRole("listitem").first();
  await row.getByRole("button", { name: /^Favourite / }).click();
  await expect(row.getByRole("button", { name: /^Favourite / })).toHaveAttribute("aria-pressed", "true");
  // The menu lies over the next friend's row, whose own link must not take its presses.
  await row.getByRole("button", { name: /^Actions for / }).click();
  for (const action of ["Remove", "Block"]) await row.getByRole("button", { name: action }).click({ trial: true });
  await page.keyboard.press("Escape");

  // A framed row keeps its frame's fill, so its name lights; away from the name, the row still opens the profile.
  const board = page.getByRole("region", { name: "Friends leaderboard" });
  await board.getByRole("radiogroup", { name: "Period", exact: true }).getByText("This week", { exact: true }).click();
  const framed = board.locator(`li[data-frame]:has(a[href="/u/${name}a${RUN}"])`).filter({ visible: true });
  const link = framed.getByRole("link");
  const fill = () => link.evaluate((a) => getComputedStyle(a).backgroundColor);
  await expect(framed).toBeVisible();
  const rest = await fill();
  await framed.hover({ position: { x: 6, y: 20 } });
  await expect.poll(fill).not.toBe(rest);
  await framed.click({ position: { x: 6, y: 20 } });
  await expect(page).toHaveURL(`/u/${name}a${RUN}`);
});
