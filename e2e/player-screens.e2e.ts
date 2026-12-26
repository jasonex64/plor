// 14b-2c-1, the player screens' review items (docs/milestones/M14-14b-2c-review-items.md): the room the shell, the
// clock bar and the right column leave goes with the page that shows them; the right column keeps a draft across
// 1200px; a question's time running out away from the game opens the feed; the result's jump,
// reactions at 320px, the leaderboard card on a new choice, and Try again when the live channel can't be opened.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { Pool } from "pg";
import { answerBox } from "./game";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { GAME } from "../src/platform/game";
import { localStack } from "../scripts/slot.ts";
import { RUN, play, signInAndPick, befriend, playToEnd, commentBox, postButton, sent } from "./players";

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

const PHONE = { width: 360, height: 800 };
const WIDE = { width: 1440, height: 900 };

async function player(browser: Browser, name: string, viewport: { width: number; height: number }, clock = false): Promise<Page> {
  const page = await (await browser.newContext({ viewport })).newPage();
  if (clock) await page.clock.install();
  await page.goto("/");
  await signInAndPick(page, name);
  return page;
}

// Plays today's run to its end, with no answer given.
async function caught(page: Page) {
  await playToEnd(page);
  await expect(page.getByText("0 points", { exact: true })).toBeVisible();
}

const bodyPadding = (page: Page) =>
  page.evaluate(() => {
    const s = getComputedStyle(document.body);
    return { top: s.paddingTop, right: s.paddingRight, bottom: s.paddingBottom, left: s.paddingLeft };
  });

// Items 12 and 43: Next.js keeps the page left hidden, and its shell, clock bar and column no longer hold the room.
// Mid-question the game is full screen with no tabs (docs/milestones/M14-14c-8-plain-game-1.md),
// so the way out of it is the browser's Back.
test("the room for the clock bar and the right column goes with the page that shows them", async ({ browser }) => {
  const page = await player(browser, "xa", PHONE);
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  const nav = page.getByRole("navigation", { name: "Main" });
  await page.goBack();
  await nav.getByRole("link", { name: "Friends" }).click();
  const clock = page.getByRole("region", { name: "Question in play" });
  await expect(clock.getByRole("timer")).toBeVisible();
  expect((await bodyPadding(page)).bottom).toBe("112px");
  await clock.getByRole("link", { name: "Back" }).click();
  await expect(answerBox(page)).toBeVisible();
  // Back on the game screen: no room at all, as the game is full screen (answers 3 and 10), and none of the hidden
  // Friends page's clock bar.
  expect(await bodyPadding(page)).toEqual({ top: "0px", right: "0px", bottom: "0px", left: "0px" });

  // From 1200px the column's room, then About from the settings sheet: a page without the shell, and no room left.
  await page.setViewportSize(WIDE);
  // Out of the full-screen game the way it came in, by Back.
  await page.goBack();
  await nav.getByRole("link", { name: "Me" }).click();
  await expect(page.getByRole("complementary", { name: "Friends feed" })).toBeVisible();
  expect((await bodyPadding(page)).right).toBe("360px");
  await nav.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "About Plor" }).click();
  await expect(page.getByRole("heading", { name: "About Plor" })).toBeVisible();
  expect(await bodyPadding(page)).toEqual({ top: "0px", right: "0px", bottom: "0px", left: "0px" });
});

// Item 45: crossing 1200px moves the game screen's feed between the right column and its place below the game.
test("a comment draft in the right column stays when the window crosses 1200px", async ({ browser }) => {
  const page = await player(browser, "xb", WIDE);
  await caught(page);
  // Written in the Feed's writing box (M26), which stays open across the widths.
  const box = await commentBox(page.getByRole("complementary", { name: /feed$/i }));
  await box.fill("a draft that must stay");
  await page.setViewportSize({ width: 1100, height: 900 });
  await expect(page.getByRole("complementary", { name: "Feed" })).toBeVisible();
  await expect(box).toHaveValue("a draft that must stay");
  await page.setViewportSize(WIDE);
  await expect(box).toHaveValue("a draft that must stay");
});

// Items 6 and 46: the database decides a timeout when the run is next read; the clock bar reaching zero reads it.
test("a question's time running out on another page opens the friends feed there", async ({ browser }) => {
  const page = await player(browser, "xc", WIDE, true);
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  // Mid-question the game is full screen with no tabs: Back to Today, whose tabs lead on.
  await page.goBack();
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Me" }).click();
  const feed = page.getByRole("complementary", { name: "Friends feed" });
  await expect(feed.getByText("Finish one of today's games to join in.")).toBeVisible();
  await expect(feed.getByRole("button", { name: "Post", exact: true })).toHaveCount(0);
  // The browser's clock is faked, the database's isn't: question 1's deadline is the run's started_at plus 3 minutes
  // (private.clock_start_ms), so the run is moved back past it, as if the time had passed there too.
  await DB.query(
    "update private.run set started_at = started_at - interval '181 seconds' where user_id = (select id from auth.users where email = $1)",
    [`${RUN}-xc@example.test`],
  );
  await page.clock.fastForward("03:01");
  await expect(page.getByRole("region", { name: "Question in play" }).getByRole("status")).toHaveText("Time's up on question 1");
  // The feed's Post button, which opens the writing box (M26).
  await expect(feed.getByRole("button", { name: "Post", exact: true })).toBeVisible();
});

// The same on Today from 768px, where the board sits in the page: once the run is over, today's card shows its end (the
// 14b-2c-1 review). On the real clock: a faked one also fires the Realtime client's own timers, and the rejoin
// that follows reloads the board whatever the page does.
test("a question's time running out on Today shows the run's end on its card", async ({ browser }) => {
  test.slow();
  const page = await player(browser, "xj", WIDE);
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  // 160 of the clock's 180 seconds (private.clock_start_ms) are passed in the database; the last 20 run out for real.
  await DB.query("update private.run set started_at = started_at - interval '160 seconds' where user_id = (select id from auth.users where email = $1)", [`${RUN}-xj@example.test`]);
  // Mid-question the game is full screen with no tabs: the browser's Back is the way to Today.
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  const board = page.getByRole("region", { name: "Friends today" });
  await expect(board).toBeVisible();
  // The seconds left, then the clock bar's zero.
  await expect(page.getByRole("region", { name: "Question in play" }).getByRole("status")).toHaveText("Time's up on question 1", { timeout: 30_000 });
  // The cards read the run again: today's card for the game has the run's end, with its Result.
  await expect(page.getByRole("region", { name: GAME.name, exact: true }).getByRole("link", { name: "Result" })).toBeVisible();
});

// Item 14: Result lands before the run has loaded; the result brings itself into view, below the phone's top bar.
test("the banner's Result opens the game screen at the result", async ({ browser }) => {
  const page = await player(browser, "xe", { width: 360, height: 400 });
  await caught(page);
  await page.goto("/");
  await page.getByRole("region", { name: GAME.name }).getByRole("link", { name: "Result" }).click();
  await expect(page).toHaveURL(/\/play$/);
  await expect(page.locator("#result")).toBeInViewport();
  // Below the phone's top bar (the clock game's result is where the page opens, with no jump to it).
  const top = () => page.evaluate(() => Math.round(document.getElementById("result")!.getBoundingClientRect().top));
  expect(await top()).toBeGreaterThanOrEqual(56);
});

// Item 10: friends who have both played react to each other's comments (behind a ⋯ since 14b-13), and a 320px phone still
// doesn't scroll sideways with its popover open. (Answer 8, your own invite link, went with the links: M17 17c.)
test("a comment's reactions fit 320px", async ({ browser }) => {
  test.slow();
  const host = await player(browser, "xf", PHONE);
  const guest = await (await browser.newContext({ viewport: PHONE })).newPage();
  await guest.goto("/friends");
  await signInAndPick(guest, "xg");
  await befriend(guest, "xg", host, "xf");
  await guest.goto("/");
  await caught(guest);
  await guest.goto("/");
  await (await commentBox(guest)).fill("fits a small phone");
  await postButton(guest).click();
  await sent(guest, "/api/comments");
  await host.goto("/");
  await caught(host);

  await host.setViewportSize({ width: 320, height: 640 });
  await host.goto("/");
  const row = host.getByRole("region", { name: "Feed" }).getByRole("article").filter({ hasText: "fits a small phone" });
  await row.getByRole("button", { name: /^Actions for / }).click();
  await expect(row.getByRole("group", { name: "Reactions" }).getByRole("button").first()).toBeVisible();
  expect(await host.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

// Item 13: the new choice's rows load under its label, with nothing of the old choice's meanwhile.
test("the leaderboard card shows nothing of the old choice while the new one loads", async ({ browser }) => {
  // A tablet's width: phones have no leaderboard card on Today (M16 16f-5, answer 19).
  const page = await player(browser, "xh", { width: 768, height: 1024 });
  const card = page.getByRole("region", { name: "Leaderboard" });
  await expect(card.getByText(/^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}$/)).toBeVisible();
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/api\/leaderboard\?/, async (route) => {
    await held;
    await route.continue();
  });
  await card.getByText("This week", { exact: true }).click();
  await expect(card.locator('[data-loading="Loading scores"]')).toBeVisible();
  await expect(card.getByText(/^[A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}$/)).toHaveCount(0);
  release();
  await expect(card.getByText(/^From [A-Z][a-z]{2} \d{1,2} [A-Z][a-z]{2}$/)).toBeVisible();
});

// Answer 14: a channel that can't be opened shows its error with Try again, and Try again opens it.
test("Try again opens the live channel after it couldn't be opened", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: PHONE })).newPage();
  await page.goto("/");
  await signInAndPick(page, "xi");
  await page.route("**/api/realtime/session", (route) => route.abort());
  await page.goto("/friends");
  const board = page.getByRole("region", { name: "Friends today" });
  const tryAgain = board.getByRole("button", { name: "Try again" });
  await expect(tryAgain).toBeVisible();
  await page.unroute("**/api/realtime/session");
  const socket = page.waitForEvent("websocket", (ws) => ws.url().includes("/realtime/v1"));
  await tryAgain.click();
  await socket;
  await expect(board.getByRole("alert")).toHaveCount(0);
});
