// A visitor plays game 1 or game 2 with no account (docs/milestones/M18-guest-play.md, 18c to 18e): Play on a game's tile on the front page,
// Start with Cloudflare's always-pass test keys (CI's .env.local, .github/workflows/e2e.yml), the run through the guest routes to
// its end (game 1) or through the seven rounds (game 2), its result with the peek at what an account adds (and Share, game 1),
// and none of the account screens. A signed-in player still plays through /api/run and sees no peek; a guest who makes an
// account the same day starts clean and plays today's game for points (answer 14). The front page's sign-in is a small link
// that opens the form at /?sign-in (answers 32 and 33). Game 2's day and words are this file's own, as the real list isn't in
// git (as play2.e2e.ts).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { asked, finishClockRun } from "./game";
import { lowContrast } from "./looks";
import { play, RUN, signInAndPick } from "./players";
import { GAME, SUBSTRINGS } from "../src/platform/game";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const ROUNDS = ["xk", "xm", "xn", "xp", "xr", "xs", "xt"];
const WORDS = ["axkb", "axmb"];
let puzzle: TodayPuzzle;
let today = "";

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
  today = (await DB.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
  await DB.query("insert into private.dictionary_word (word_key, spelling, plain, everyday) select w, w, w, true from unnest($1::text[]) as w on conflict do nothing", [WORDS]);
  await DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ('substrings', $1::date, $2) on conflict do nothing", [today, { format: 1, game_id: "substrings", date: today, rounds: ROUNDS, bonus_letter: "j" }]);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  // What a guest left on the fixture days: a run that is still going, which references its puzzle.
  await DB.query("delete from private.guest_run where puzzle_date = $1::date", [today]);
  await DB.query("delete from private.puzzle where game_id = 'substrings' and puzzle_date = $1::date", [today]);
  await DB.query("delete from private.dictionary_word where word_key = any($1)", [WORDS]);
  await removePuzzle(DB, puzzle);
  await DB.end();
});

// The peek under a guest's result (src/app/guest-peek.tsx): the words name the region, the link goes where every Sign in
// goes (answer 33), and the drawn stand-in, blurred, is hidden from screen readers (answer 15).
const PEEK = "Make an account to keep your streak, see your friends and play today's game for points";
// A game's tile on the signed-out front page, and its way in (docs/milestones/M27-front-page.md, 27b).
const playAsGuest = (page: Page, game: typeof GAME | typeof SUBSTRINGS) => page.getByRole("region", { name: game.name, exact: true }).getByRole("link", { name: "Play", exact: true });
const peek = (page: Page) => page.getByRole("region", { name: PEEK, exact: true });
async function expectPeek(region: Locator): Promise<void> {
  await expect(region).toBeVisible();
  await expect(region.getByRole("link")).toHaveCount(1);
  const link = region.getByRole("link", { name: "Make an account", exact: true });
  await expect(link).toHaveAttribute("href", "/?sign-in");
  // The words' card sits over the stand-in: a press on the link reaches it, not the drawing.
  await link.click({ trial: true });
  const standIn = region.locator(":scope > [aria-hidden='true']");
  await expect(standIn).toHaveCount(1);
  // The blur is the CSS's 4px (src/app/guest-peek.module.css, .standIn).
  expect(await standIn.evaluate((el) => getComputedStyle(el).filter)).toBe("blur(4px)");
}

test("a visitor plays game 1 as a guest from the front page, through the guest routes only, to the result with Share and the peek", { tag: "@visual" }, async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(new URL(request.url()).pathname);
  });

  await page.goto("/");
  // Play first, sign in second: a small link, not the form (answer 32).
  await expect(page.getByRole("link", { name: "Sign in to see how your friends did", exact: true })).toHaveAttribute("href", "/?sign-in");
  await expect(page.getByRole("button", { name: "Email me a sign-in code" })).toHaveCount(0);
  await playAsGuest(page, GAME).click();
  await expect(page).toHaveURL(/\/play$/);

  // Nothing of an account is on the screen: no shell navigation, and a way to sign in instead.
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Start", exact: true }).click();
  await finishClockRun(page, ["dog", "cat"]);

  // The result, with Share and the peek under it (answer 2); it stays until the day ends (M19 answers 3 and 10).
  await expect(page.getByText("35 points", { exact: true })).toBeVisible();
  await expect(page.getByText("2 answers", { exact: true })).toBeVisible();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Share", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(new RegExp(`\n${localStack().appUrl}/$`));
  await expectPeek(peek(page));

  expect(posts).toEqual(expect.arrayContaining(["/api/guest/run/start", "/api/guest/run/answer", "/api/guest/run/next", "/api/guest/run/finish"]));
  expect(posts.filter((path) => path.startsWith("/api/run"))).toEqual([]);
  for (const name of ["Friends", "Groups", "Me", "Settings"]) await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  await expect(page.getByText("Comments", { exact: true })).toHaveCount(0);

  // Back on the front page the guest's own run is on the card (the guest cookie reaches /api/guest from "/"): Result,
  // not Play again (M20 20n-7, review).
  await page.goto("/");
  const card = page.getByRole("region", { name: GAME.name, exact: true });
  await expect(card.getByRole("link", { name: "Result", exact: true })).toBeVisible();
  // With the guest's own points in place of the tile's line (M27 27b).
  await expect(card.getByText("35 points", { exact: true })).toBeVisible();
  await expect(card.getByText("Three questions, one clock.", { exact: true })).toHaveCount(0);
  await expect(playAsGuest(page, GAME)).toHaveCount(0);
});

const runOut = async () => {
  await DB.query("update private.guest_run set started_at = started_at - interval '21 seconds' where game_id = 'substrings'");
  await DB.query("update private.guest_question_open set opened_at = opened_at - interval '21 seconds' where game_id = 'substrings'");
};
const game2 = (page: Page) => page.getByRole("region", { name: SUBSTRINGS.name, exact: true });

test("a visitor plays game 2 as a guest from the front page, through the guest routes only, to the score and the peek", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(new URL(request.url()).pathname);
  });

  await page.goto("/");
  await playAsGuest(page, SUBSTRINGS).click();
  await expect(page).toHaveURL(/\/play2$/);
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Sign in", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Start", exact: true }).click();
  const box = page.getByLabel("Your word");
  await expect(page.getByText("xk", { exact: true })).toBeVisible();
  await box.fill("axkb");
  await box.press("Enter");
  // The sentence as the eye sees it; the same words are also the status message (as e2e/play2.e2e.ts's `sentence`).
  await expect(game2(page).locator("p:not([role='status'])", { hasText: "axkb +25" })).toBeVisible();
  await game2(page).getByRole("button", { name: "Next", exact: true }).click();

  // Rounds 2 to 7 run out in the database, and the next try finds it.
  for (let round = 2; round <= 7; round++) {
    await expect(page.getByText(`Round ${round} of 7`)).toBeVisible();
    await runOut();
    await box.fill("axmb");
    await box.press("Enter");
    await expect(game2(page).locator("[data-tier='missed']")).toBeVisible();
    if (round < 7) await game2(page).getByRole("button", { name: "Next", exact: true }).click();
  }
  await game2(page).getByRole("button", { name: "See results", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Your score", exact: true })).toBeVisible();
  // The peek under the score, and no Share: game 2 has none for anyone (src/app/substrings.tsx).
  await expectPeek(peek(page));
  await expect(page.getByRole("button", { name: "Share", exact: true })).toHaveCount(0);

  expect(posts).toEqual(expect.arrayContaining(["/api/guest/substrings/start", "/api/guest/substrings/try", "/api/guest/substrings/next"]));
  expect(posts.filter((path) => path.startsWith("/api/substrings") || path.startsWith("/api/run"))).toEqual([]);
  for (const name of ["Friends", "Groups", "Me", "Settings"]) await expect(page.getByRole("link", { name, exact: true })).toHaveCount(0);
  await expect(page.getByText("Comments", { exact: true })).toHaveCount(0);

  // Back on the front page the guest's own run is on the card (the guest cookie reaches /api/guest from "/"): Result,
  // not Play again (M20 20n-7, review).
  await page.goto("/");
  const card = page.getByRole("region", { name: SUBSTRINGS.name, exact: true });
  await expect(card.getByRole("link", { name: "Result", exact: true })).toBeVisible();
  await expect(card.getByText(/^\d+ points$/)).toBeVisible();
  await expect(playAsGuest(page, SUBSTRINGS)).toHaveCount(0);
});

test("a signed-in player still plays through /api/run, and their result has Share and no peek", { tag: "@visual" }, async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(new URL(request.url()).pathname);
  });
  await page.goto("/");
  await signInAndPick(page, "gsigned");
  await play(page);
  await finishClockRun(page, ["dog"]);
  await expect(page.getByText("10 points", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();
  await expect(peek(page)).toHaveCount(0);
  expect(posts).toEqual(expect.arrayContaining(["/api/run/start", "/api/run/answer", "/api/run/finish"]));
  expect(posts.filter((path) => path.startsWith("/api/guest"))).toEqual([]);
});

// Me's totals (as e2e/me.e2e.ts reads them).
const total = (page: Page, region: string, label: string) =>
  page.getByRole("region", { name: region, exact: true }).locator("div", { has: page.getByText(label, { exact: true }) }).locator("dd");

// Answers 9 and 14: nothing of a guest run carries into the account (the run itself waits for the day's purge), so the new account starts clean, and it may still play today's game for
// points, which then count as any player's run does.
test("a guest who makes an account the same day starts clean and plays today's game for points", { tag: "@visual" }, async ({ browser }) => {
  // Two runs and a sign-in: 25.6 s of the default 30 s on a warm local dev server (2026-11-12).
  test.slow();
  const page = await (await browser.newContext()).newPage();
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST") posts.push(new URL(request.url()).pathname);
  });
  await page.goto("/");
  await playAsGuest(page, GAME).click();
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await finishClockRun(page, ["dog"]);
  await expect(page.getByText("10 points", { exact: true })).toBeVisible();

  await peek(page).getByRole("link", { name: "Make an account", exact: true }).click();
  await expect(page).toHaveURL(/\/\?sign-in$/);
  await signInAndPick(page, "gnew");

  // Clean: no streak and no totals from the guest run.
  await expect(page.getByRole("link", { name: "0 day streak, Seed" }).first()).toBeVisible();
  await page.goto("/me");
  for (const label of ["points all time", "days played", "day streak now", "longest streak"]) await expect(total(page, "All games", label)).toHaveText("0");

  // Today's game, for points, through the player's routes.
  await page.goto("/");
  await play(page);
  await finishClockRun(page, ["dog"]);
  await expect(page.getByText("10 points", { exact: true })).toBeVisible();
  await expect(peek(page)).toHaveCount(0);
  expect(posts).toEqual(expect.arrayContaining(["/api/run/start", "/api/run/answer"]));
  // It counts as a player's run does (as e2e/me.e2e.ts reads a finished run). Me's points all time add a day only once it
  // has closed (src/game/me.ts, allTimePoints), so today's points are the result's.
  await page.goto("/me");
  await expect(total(page, "All games", "day played")).toHaveText("1");
  await expect(total(page, "All games", "day streak now")).toHaveText("1");
});

test("the front page shows the sign-in form only at /?sign-in", async ({ page }) => {
  await page.goto("/?sign-in");
  await expect(page.getByRole("heading", { name: "Sign in", exact: true })).toBeVisible();
  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByRole("button", { name: "Email me a sign-in code" })).toBeVisible();
  await page.goto("/");
  await expect(playAsGuest(page, GAME)).toBeVisible();
  await expect(page.getByLabel("Email")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Sign in", exact: true })).toHaveCount(0);
});

// M27 27b and 27c (docs/milestones/M27-front-page.md): the signed-out front page is the logo with Sign in beside it, a
// headline and one line saying what Plor is, the day once with the time to the next puzzles, then a tile for each game
// drawn in the game's look with its name, one line, Play and How to play; then "Better with
// friends" with the link to sign in beside a drawn board, and the live games. At /?sign-in the form is above the tiles
// and holds the page's one raised button (M20, answer 47).
test("the signed-out front page is the logo, a headline, the day once, a tile for each game, then friends with Sign in and the live games", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  const line = page.getByText("Everyone gets the same puzzles. Play right now, no account needed.");
  // The heading is the logo, the word read and not drawn as text; Sign in is at the right end of its line.
  const heading = page.getByRole("heading", { level: 1, name: "Plor", exact: true });
  const logo = heading.locator("svg[data-logo]");
  await expect(logo).toBeVisible();
  await expect(logo.locator("[data-petal]")).toHaveCount(3);
  expect(await heading.locator(".site-name > span").evaluate((word) => getComputedStyle(word).fontSize)).toBe("0px");
  const topSignIn = page.getByRole("link", { name: "Sign in", exact: true });
  await expect(topSignIn).toHaveAttribute("href", "/?sign-in");
  const [logoBox, signInBox] = [(await logo.boundingBox())!, (await topSignIn.boundingBox())!];
  expect(signInBox.x).toBeGreaterThan(logoBox.x + logoBox.width);
  expect(signInBox.y).toBeLessThan(logoBox.y + logoBox.height);
  expect(signInBox.y + signInBox.height).toBeGreaterThan(logoBox.y);
  await expect(page.getByText("Three word games.")).toBeVisible();
  const live = page.getByRole("region", { name: "Friends over? Play live", exact: true });
  const tiles = [GAME, SUBSTRINGS].map((game) => [page.getByRole("region", { name: game.name, exact: true }), game] as const);
  const friends = page.getByRole("region", { name: "Better with friends", exact: true });
  const next = page.getByRole("timer");
  const signIn = friends.getByRole("link", { name: "Sign in to see how your friends did", exact: true });
  const raised = page.locator("a[class*='primary'], button[class*='primary']").filter({ visible: true });
  const top = async (el: Locator) => (await el.boundingBox())!.y;

  for (const [tile, game] of tiles) {
    await expect(tile.getByRole("heading", { level: 2, name: game.name, exact: true })).toBeVisible();
    await expect(playAsGuest(page, game)).toHaveAttribute("href", game.path);
    await expect(tile.getByRole("button", { name: "How to play", exact: true })).toHaveCount(1);
    // One line of words, and no chips, day or countdown of the tile's own.
    await expect(tile.locator("p").filter({ visible: true })).toHaveCount(1);
    // The tile is its game's look all over, as on Today (M44 44h), its words at 4.5 to 1 on it (WCAG 1.4.3).
    const card = tile.locator("[data-look]");
    await expect(card).toHaveAttribute("data-look", game === GAME ? "radio" : "cutpaper");
    expect(await lowContrast(card), game.name).toEqual([]);
    // A press on its drawing goes where Play does (cover.tsx).
    expect(await card.locator("[data-stage]").evaluate((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      window.scrollBy(0, y);
      const at = document.elementFromPoint(x + width / 2, el.getBoundingClientRect().y + height / 2);
      window.scrollTo(0, 0);
      return at?.closest("a")?.getAttribute("href");
    }), game.name).toBe(game.path);
  }
  // The day is on the page once.
  await expect(page.getByText(/^\w+day \d{1,2} \w+$/)).toHaveCount(1);
  await expect(signIn).toHaveAttribute("href", "/?sign-in");
  await expect(next).toHaveText(/^Next puzzles in \d{1,2}:\d\d:\d\d$/);
  // The board beside the words is a drawing: its four rows are there, two in frames, and nothing of it is read out.
  await expect(friends.getByRole("list")).toHaveCount(0);
  await expect(friends.locator("ol > li")).toHaveCount(4);
  await expect(friends.locator("ol > li[data-frame]")).toHaveCount(2);
  await expect(friends.locator("[aria-hidden='true'] ol")).toHaveCount(1);
  // The live games, each with its way in, and the card to join a room.
  await expect(live.getByRole("link", { name: "Play", exact: true })).toHaveCount(2);
  await expect(live.getByRole("region", { name: "Join a room", exact: true })).toBeVisible();
  // Down the page: the line, the countdown, the tiles, friends with Sign in, the live games.
  const order = [await top(line), await top(next), await top(tiles[0][0]), await top(friends), await top(live)];
  expect(order).toEqual([...order].sort((a, b) => a - b));
  // The one raised button is the first game's Play; the other tiles' are flat and as wide.
  await expect(raised).toHaveCount(1);
  await expect(raised).toHaveAttribute("href", GAME.path);
  const widths = await Promise.all(tiles.map(async ([, game]) => (await playAsGuest(page, game).boundingBox())!.width));
  expect(Math.abs(widths[0] - widths[1])).toBeLessThanOrEqual(1);
  // Side by side on a computer, one under another on a phone, each as wide and, in a row, as tall as the other; no
  // carousel.
  await expect(page.getByRole("group", { name: "Today's games", exact: true })).toHaveCount(0);
  const [first, second] = await Promise.all(tiles.map(([tile]) => tile.boundingBox()));
  expect(second!.width).toBeCloseTo(first!.width, 0);
  if (page.viewportSize()!.width >= 768) {
    expect(second!.y).toBe(first!.y);
    expect(second!.height).toBeCloseTo(first!.height, 0);
  } else {
    expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height);
    // The main button is in the first screen.
    await expect(raised).toBeInViewport();
  }

  // Sign in opens the form first on the page, in view, above the tiles; it holds the raised button now.
  await signIn.click();
  await expect(page).toHaveURL(/\/\?sign-in$/);
  const email = page.getByLabel("Email");
  await expect(email).toBeInViewport();
  expect(await top(email)).toBeLessThan(await top(tiles[0][0]));
  await expect(tiles[0][0].locator("[class*='primary']").filter({ visible: true })).toHaveCount(0);
  await expect(raised).toHaveCount(1);
  await expect(signIn).toHaveCount(0);
  await expect(friends).toBeVisible();
});

// Start pressed before Cloudflare's script has loaded waits for it, up to BOT_CHECK_LOAD_MS, and then plays; it isn't
// the check being down (docs/milestones/M21-faster-e2e.md, answers 12 to 14: seen on a built app, where the page can be
// pressed before the script arrives). The script is held until Start has been pressed.
test("a Start pressed before the bot check has loaded waits for it", async ({ page }) => {
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("https://challenges.cloudflare.com/turnstile/**", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/play");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  release();
  await asked(page, "Name an animal");
  await expect(page.getByText("The check isn't working on our side right now.", { exact: false })).toHaveCount(0);
});
