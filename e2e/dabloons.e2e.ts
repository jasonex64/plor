// Dabloons as a player meets them (docs/milestones/M34-dabloons.md, 34b): the counter beside the streak, and the pop-up that
// shows by itself after a finished game. What is paid, and when, is src/dabloons/dabloons.db.test.ts's.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, playToEnd, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

// The counter that shows: the phone's top bar and the sidebar each hold one.
const counter = (page: Page, total: number) => page.locator("[data-purse]").filter({ visible: true }).filter({ hasText: new RegExp(`^${total} dabloons$`) });
const popup = (page: Page) => page.getByRole("status").filter({ hasText: /You got \d+ dabloons/ });
// Every number of coins seen in the air at once, from before the page's own scripts run.
const watchCoins = (page: Page) =>
  page.addInitScript(() => {
    const seen = window as unknown as { coins: number };
    seen.coins = 0;
    new MutationObserver(() => {
      seen.coins = Math.max(seen.coins, document.querySelectorAll("[data-coin-in-air]").length);
    }).observe(document, { childList: true, subtree: true });
  });
const coinsSeen = (page: Page) => page.evaluate(() => (window as unknown as { coins: number }).coins);

for (const motion of ["no-preference", "reduce"] as const) {
  test(`a finished game's dabloons show by themselves and end in the counter, motion: ${motion}`, { tag: "@visual" }, async ({ page }, { project }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await watchCoins(page);
    await page.goto("/");
    await signInAndPick(page, `d${motion[0]}${project.name[0]}`);
    await expect(counter(page, 0)).toBeVisible();
    await playToEnd(page);
    await expect(popup(page)).toContainText("You got 10 dabloons: day 1 in a row.");
    // It leaves by itself, and what it held is in the counter.
    await expect(popup(page)).toHaveCount(0);
    await expect(counter(page, 10)).toBeVisible();
    expect(await coinsSeen(page)).toBe(motion === "reduce" ? 0 : 6);
    // Shown once: opened again, the total is there and no pop-up.
    const collected = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/dabloons");
    await page.reload();
    await collected;
    await expect(counter(page, 10)).toBeVisible();
    await expect(popup(page)).toHaveCount(0);
  });
}

// A payment whose pop-up the player never saw, such as one from a page closed at the end of a game.
test("payments not shown yet are shown on opening, one after the other, and a tap sends one on", { tag: "@visual" }, async ({ page }, { project }) => {
  await page.goto("/");
  const name = `du${project.name[0]}`;
  await signInAndPick(page, name);
  await expect(counter(page, 0)).toBeVisible();
  await DB.query(
    `insert into private.dabloon_ledger (user_id, reason, day, amount)
     select u.id, p.reason, private.today() - 1, p.amount from auth.users u, (values (1, 'daily', 25), (2, 'all_games', 10)) p(n, reason, amount)
     where u.email = $1 order by p.n`,
    [`${RUN}-${name}@example.test`],
  );
  await page.reload();
  await expect(popup(page)).toContainText("You got 25 dabloons: day 4 in a row.");
  // The total says what has landed, not what is on its way.
  await expect(counter(page, 0)).toBeVisible();
  await page.getByText("+25", { exact: true }).click();
  await expect(popup(page)).toContainText("You got 10 dabloons: every game done.");
  await expect(counter(page, 25)).toBeVisible();
  await expect(counter(page, 35)).toBeVisible();
  await expect(popup(page)).toHaveCount(0);
});
