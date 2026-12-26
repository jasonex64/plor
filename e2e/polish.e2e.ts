// The polish round as a player meets it (docs/milestones/M48-visual-audit.md): at every width no page scrolls sideways and nothing
// that is pressed, named or headed breaks over two lines (answers 2, 4 and 7); the search is a row that unrolls into its
// field and rolls back up (answer 5); and what opens and closes moves, and doesn't for a player who asked for less motion (answer 1).
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME } from "../src/platform/game";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

// What is wrong with the page as it is drawn: wider than its window; a button, a tab, a heading or a label with words that
// take more than one line; or a text in the site's own font lighter than 500 (answer 8;
// the games' display fonts come in one weight, a heavy one, whatever number it is given).
const wrongs = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    if (document.scrollingElement!.scrollWidth > innerWidth) out.push(`the page is ${document.scrollingElement!.scrollWidth}px wide`);
    const words = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (words.nextNode()) {
      const node = words.currentNode;
      const el = node.parentElement!;
      if (!node.textContent!.trim() || el.closest("script, style, .sr-only, [inert]") || !el.checkVisibility({ visibilityProperty: true })) continue;
      const { fontFamily, fontWeight } = getComputedStyle(el);
      if (fontFamily === getComputedStyle(document.body).fontFamily && Number(fontWeight) < 500) out.push(`thin: "${node.textContent}"`);
      if (!el.closest(":is(main, dialog[open]) :is(button, h1, h2, h3, label, dt, summary), nav a, header a")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      if (new Set([...range.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top))).size > 1) out.push(`two lines: "${node.textContent}"`);
    }
    return out;
  });

test("no page scrolls sideways, and no button, name or heading takes two lines or is thin, from 320px to 1440px", { tag: "@visual" }, async ({ page }) => {
  test.slow();
  await page.goto("/");
  // 305 is a 320px window less a 15px scrollbar, which some browsers take from the page.
  const widths = [305, 320, 390, 768, 1280, 1440];
  const check = async (path: string, open?: () => Promise<void>) => {
    await page.goto(path);
    await expect(page.locator("[data-loading]")).toHaveCount(0);
    await open?.();
    for (const width of widths) {
      await page.setViewportSize({ width, height: 844 });
      await expect.poll(() => wrongs(page), { message: `${path} at ${width}px` }).toEqual([]);
    }
  };
  for (const path of ["/", "/about", "/privacy"]) await check(path);
  await page.goto("/");
  await signInAndPick(page, "pw");
  for (const path of ["/", GAME.path, "/live", "/friends", "/groups", "/me", "/streak", "/shop", "/missions", `/u/pw${RUN}`]) await check(path);
  await check("/me", () => page.getByRole("button", { name: "Settings" }).filter({ visible: true }).click());
  await page.goto("/groups");
  await page.getByLabel("New group's name").fill("Narrow Club");
  await page.getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  await check(new URL(page.url()).pathname);
});

// The motions running on the page now, by name.
const motions = (page: Page) => page.evaluate(() => document.getAnimations().map((a) => (a as CSSAnimation).animationName ?? "").filter(Boolean));

test("Find a player is a row that unrolls into its field, and rolls back up on Escape", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "ps");
  await page.goto("/friends");
  const find = page.getByRole("region", { name: "Find a player" });
  const row = find.getByRole("button", { name: "Find a player" });
  await expect(row).toBeVisible();
  // The whole row is the button.
  const [card, button] = await Promise.all([find.boundingBox(), row.boundingBox()]);
  expect(button!.width).toBeCloseTo(card!.width, 0);
  await expect(find.getByRole("textbox")).toHaveCount(0);
  await row.click();
  expect((await motions(page)).some((name) => name.endsWith("unroll"))).toBe(true);
  const field = find.getByRole("textbox", { name: "Their exact username" });
  await expect(field).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(field).toHaveCount(0);
  await expect(row).toBeFocused();
});

test("less motion asked for: the search opens at once, with nothing moving", async ({ browser }) => {
  const page = await (await browser.newContext({ reducedMotion: "reduce" })).newPage();
  await page.goto("/");
  await signInAndPick(page, "pz");
  await page.goto("/friends");
  await page.getByRole("button", { name: "Find a player" }).click();
  expect((await motions(page)).filter((name) => name.endsWith("unroll"))).toEqual([]);
  await expect(page.getByRole("textbox", { name: "Their exact username" })).toBeFocused();
});
