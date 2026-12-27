// A box that only goes to one place is itself what is pressed (src/app/cover.tsx; the human, 2026-12-27: "u should probably
// just go there by clicking anywhere on that entire row, so the button doesnt even need to exist").
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "../src/platform/game";
import { RUN, signInAndPick } from "./players";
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
