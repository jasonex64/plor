// 14b-23, small jumps and finds (docs/milestones/M14-14b-23-small-jumps-and-finds.md): the result comes into view when
// Result is tapped and not again by itself (answer 2), and a time-up on the Friends tab reloads the board alone
// (answer 7). The clock's last 20 seconds run out for real: with a faked clock the server, which reads the real one,
// can put the countdown back (the time-up flake in ROADMAP For M14). Find a player, the board's rows, the run's
// line and Undo are checked in the files that already build their scenes (leaderboard-graph, live-board,
// screen-readers).
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, play, signInAndPick } from "./players";
import { answerBox } from "./game";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const PHONE = { width: 390, height: 844 };
let puzzle: TodayPuzzle;

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

const tab = (page: Page, name: string) => page.getByRole("navigation", { name: "Main" }).getByRole("link", { name });

// Signed in on Today: starts question 1, then goes to the Friends tab, where its clock bar counts down. Mid-question
// the game is full screen with no tabs (docs/milestones/M14-14c-8-plain-game-1.md), so the way
// out is the browser's Back to Today, whose tabs lead on.
// The clock has 20 seconds left there: 160 of its 180 (private.clock_start_ms) are passed in the database.
async function inPlayOnFriends(page: Page, who: string) {
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  await DB.query("update private.run set started_at = started_at - interval '160 seconds' where user_id = (select id from auth.users where email = $1)", [`${RUN}-${who}@example.test`]);
  await page.goBack();
  await tab(page, "Friends").click();
  await expect(page.getByRole("region", { name: "Friends leaderboard" })).toBeVisible();
  await page.waitForLoadState("networkidle");
}

// The clock's last seconds, run out on the clock bar.
const timedOut = (page: Page) =>
  expect(page.getByRole("region", { name: "Question in play" }).getByRole("status")).toHaveText("Time's up on question 1", { timeout: 30_000 });

test("the result comes into view when Result is tapped, and not again by itself (answer 2)", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: PHONE })).newPage();
  test.slow();
  await page.goto("/");
  await signInAndPick(page, "zr");
  await inPlayOnFriends(page, "zr");
  await timedOut(page);
  await page.getByRole("region", { name: "Question in play" }).getByRole("link", { name: "Result" }).click();
  const result = page.locator("#result");
  await expect(result).toBeInViewport();
  // The clock bar's Result link goes to the result's address, which stays in the address bar.
  await expect(page).toHaveURL(/\/play#result$/);

  // Scrolled back up, away and back: the game page shown again stays where it was.
  await page.evaluate(() => window.scrollTo(0, 0));
  await tab(page, "Friends").click();
  await expect(page).toHaveURL(/\/friends$/);
  await page.goBack();
  await expect(result).toBeVisible();
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  // The game screen has no Result of its own since M20 20n-4 (answer 84): the result is in its one card. Today's
  // Result, with the result already drawn, is e2e/today.e2e.ts's.
  await expect(page.getByRole("main").getByRole("link", { name: "Result" })).toHaveCount(0);
});

// Friends today lights a friend's icon whether or not the player has finished, so their own time-up changes nothing on the
// tab (docs/milestones/M29-declutter.md; before it the board was read again).
test("a time-up on the Friends tab reloads nothing on it (answer 7)", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: PHONE })).newPage();
  test.slow();
  await page.goto("/");
  await signInAndPick(page, "zt");
  await inPlayOnFriends(page, "zt");
  // The parts that stay: marked, so a remount (a new node) shows.
  const kept = [page.getByRole("region", { name: "Friends today" }), page.getByRole("region", { name: "Friends leaderboard" }), page.getByRole("region", { name: "Your friends" })];
  for (const part of kept) await part.evaluate((el) => el.setAttribute("data-kept", ""));
  const asked: string[] = [];
  page.on("request", (r) => void asked.push(new URL(r.url()).pathname));

  await timedOut(page);
  await page.waitForLoadState("networkidle");
  expect(asked.filter((path) => path.startsWith("/api/board") || path.startsWith("/api/leaderboard") || path.startsWith("/api/friends"))).toEqual([]);
  for (const part of kept) await expect(part).toHaveAttribute("data-kept");
});
