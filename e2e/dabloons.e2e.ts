// Dabloons as a player meets them (docs/milestones/M34-dabloons.md, 34b and 34c): the counter beside the streak, and the pop-up that
// shows by itself after a finished game. What is paid, and when, is src/dabloons/dabloons.db.test.ts's.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { asked } from "./game";
import { RUN, play, playToEnd, signInAndPick } from "./players";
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

test("a closed week's two payments show together, with the place on each board", { tag: "@visual" }, async ({ page }, { project }) => {
  await watchCoins(page);
  await page.goto("/");
  const name = `dm${project.name[0]}`;
  await signInAndPick(page, name);
  await expect(counter(page, 0)).toBeVisible();
  await DB.query(
    `insert into private.dabloon_ledger (user_id, reason, day, amount)
     select u.id, p.reason, date_trunc('week', private.today()::timestamp)::date - 7, p.amount
     from auth.users u, (values (1, 'weekly_friends', 100), (2, 'weekly_group', 10)) p(n, reason, amount) where u.email = $1 order by p.n`,
    [`${RUN}-${name}@example.test`],
  );
  await page.reload();
  await expect(popup(page)).toContainText("You got 110 dabloons: 1st with friends and played in a group last week.");
  await expect(page.getByText("+110", { exact: true })).toBeInViewport({ ratio: 1 });
  // It stays 4 s and its last coin lands about 1 s later (docs/milestones/M34-dabloons.md, Numbers).
  await expect(popup(page)).toHaveCount(0, { timeout: 10_000 });
  await expect(counter(page, 110)).toBeVisible();
  expect(await coinsSeen(page)).toBe(10);
  // Both are marked seen.
  const collected = page.waitForResponse((r) => new URL(r.url()).pathname === "/api/dabloons");
  await page.reload();
  expect(await (await collected).json()).toMatchObject({ balance: 110, unseen: [] });
});

test("a week's missions show together, each by its name", { tag: "@visual" }, async ({ page }, { project }) => {
  await page.goto("/");
  const name = `dq${project.name[0]}`;
  await signInAndPick(page, name);
  await expect(counter(page, 0)).toBeVisible();
  await DB.query(
    `insert into private.dabloon_ledger (user_id, reason, day, amount)
     select u.id, p.reason, date_trunc('week', private.today()::timestamp)::date - p.ago, p.amount
     from auth.users u, (values (1, 'mission_win', 7, 50), (2, 'mission_two', 0, 30), (3, 'mission_full', 0, 50)) p(n, reason, ago, amount) where u.email = $1 order by p.n`,
    [`${RUN}-${name}@example.test`],
  );
  await page.reload();
  // Another week's is a pop-up of its own.
  await expect(popup(page)).toContainText("You got 50 dabloons: mission done, Win a live game.");
  await page.getByText("+50", { exact: true }).first().click();
  await expect(popup(page)).toContainText("You got 80 dabloons: missions done, Finish 2 live games and Finish a live game with 5 or more players.");
  await expect(page.getByText("+80", { exact: true })).toBeInViewport({ ratio: 1 });
  // It stays 4 s and its last coin lands about 1 s later (docs/milestones/M34-dabloons.md, Numbers).
  await expect(popup(page)).toHaveCount(0, { timeout: 10_000 });
  await expect(counter(page, 130)).toBeVisible();
});

// It waits for the player: not in a tab out of view, nor under a game, which covers the counter. One cut short comes back.
test("a payment waits while the tab is out of view or a game is in play, and shows again if it was cut short", async ({ page }) => {
  // Playwright's pages always count as in view, so the test says when this one isn't.
  await page.addInitScript(() => {
    let view: DocumentVisibilityState = window.sessionStorage.getItem("test.view") === "hidden" ? "hidden" : "visible";
    Object.defineProperty(document, "visibilityState", { get: () => view });
    window.addEventListener("test.view", (event) => {
      view = (event as CustomEvent<DocumentVisibilityState>).detail;
      window.sessionStorage.setItem("test.view", view);
      document.dispatchEvent(new Event("visibilitychange"));
    });
  });
  const turnTab = (view: DocumentVisibilityState) => page.evaluate((detail) => void window.dispatchEvent(new CustomEvent("test.view", { detail })), view);
  await page.goto("/");
  await signInAndPick(page, "dw");
  await expect(counter(page, 0)).toBeVisible();
  await DB.query("insert into private.dabloon_ledger (user_id, reason, day, amount) select id, 'daily', private.today() - 1, 15 from auth.users where email = $1", [
    `${RUN}-dw@example.test`,
  ]);
  await turnTab("hidden");
  await page.reload();
  // The counter shows once the payment is read, and leaves out what hasn't been shown.
  await expect(counter(page, 0)).toBeVisible();
  await expect(popup(page)).toHaveCount(0);
  await play(page);
  await asked(page, "Name an animal");
  await turnTab("visible");
  await expect(popup(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Back to Today" }).click();
  await expect(popup(page)).toContainText("You got 15 dabloons");
  // Cut short: the tab goes out of view and the page is opened again.
  await turnTab("hidden");
  await expect(popup(page)).toHaveCount(0);
  await page.reload();
  await expect(counter(page, 0)).toBeVisible();
  await turnTab("visible");
  await expect(popup(page)).toContainText("You got 15 dabloons");
  await expect(counter(page, 15)).toBeVisible();
});
