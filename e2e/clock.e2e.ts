// The clock game's screens (docs/milestones/M23-23d-the-screens.md, 23d-1; the server's side is M23-23c's): on a day in format 4, a
// signed-in player and a guest play from Start to the end on one clock: an accepted answer's name, tier, seconds and points
// under the input, "Already said" and "Not on the list" for the rest, Next on questions 1 and 2 and Finish only on question 3,
// the same run after a reload or in a second tab, an end that comes by itself when the clock runs out, and the input and the
// last answer inside the visible area with a phone keyboard open. The day is the fixture's first three questions (src/test/
// answer-fixture.ts, fixtureClockDay): dog and bear are common, cat uncommon, cherry rare. 23d-2 adds the result's missed answers (the
// same nine for two players), Share, and a friend's question and points on the live board.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME } from "../src/platform/game";
import { answerBox, asked, finishClockRun, say } from "./game";
import { removePuzzle, todayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";
import { RUN, befriend, openBoard, signInAndPick } from "./players";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let day: { created: string };

// The clipboard is allowed, so Share copies rather than showing the text to copy by hand.
test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test.beforeAll(async () => {
  day = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.query("delete from private.guest_run where puzzle_date = $1::date", [day.created]);
  await removePuzzle(DB, day);
  await DB.end();
});

const outcome = (page: Page) => page.getByRole("status", { name: "Last answer" });
const chip = (page: Page, text: string) => page.getByText(text, { exact: true });
const heading = (page: Page, prompt: string) => page.getByRole("heading", { name: prompt, exact: true });

// Questions 1 to 3 as the first three tests play them, from the card's Start to the end: 10 + 25 + 50 + 10 points. Leaves
// the end showing. Checks what a player sees along the way.
async function playRun(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(heading(page, "Name an animal")).toBeVisible();
  await expect(chip(page, "Question 1 of 3")).toBeVisible();
  await expect(chip(page, "0 points")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText(/^\d+ seconds left$/);
  await expect(chip(page, "0 answers")).toBeVisible();
  await expect(page.getByRole("button", { name: "Finish", exact: true })).toHaveCount(0);
  // Said on the play screen, beside the button: a player can move on and keeps the clock (the human, 2026-12-26).
  await expect(page.getByText("Stuck? Move on. The clock comes with you.", { exact: true })).toBeVisible();

  // An accepted answer: its name, tier, the seconds it added and its points; the score moves. The first answer adds
  // its tier's whole time.
  await say(page, "dog");
  await expect(outcome(page)).toHaveText("dogCommon+1.5 s+10 points");
  await expect(chip(page, "10 points")).toBeVisible();
  await expect(chip(page, "1 answer")).toBeVisible();

  // A repeat, under another name of the same answer: nothing moves, and only this line is shown.
  await say(page, "dogs");
  await expect(outcome(page)).toHaveText("Already said");
  await expect(chip(page, "10 points")).toBeVisible();
  await expect(chip(page, "1 answer")).toBeVisible();

  await say(page, "zzz qqq");
  await expect(outcome(page)).toHaveText("Not on the list");
  await expect(chip(page, "10 points")).toBeVisible();
  await expect(chip(page, "1 answer")).toBeVisible();
  // The answers given on this question stay listed, each under its tier (docs/milestones/M44-bigger-game-screens.md,
  // answer 8, which replaces M23's answer 41): the first answer is still on the screen, on the common tier's band, with its made-up frequency after it.
  await expect(page.getByRole("list", { name: "Overplayed, common answers", exact: true }).getByRole("listitem")).toHaveText([/^dog[\d.]+$/]);

  await say(page, "cat");
  await expect(outcome(page)).toContainText("Uncommon");
  await expect(outcome(page)).toContainText(/\+\d+(\.\d)? s\+25 points$/);
  await expect(chip(page, "35 points")).toBeVisible();
  await expect(chip(page, "2 answers")).toBeVisible();

  // Next opens question 2, with nothing to go back to.
  await page.getByRole("button", { name: "Next question", exact: true }).click();
  await expect(heading(page, "Name a fruit")).toBeVisible();
  await expect(chip(page, "Question 2 of 3")).toBeVisible();
  await expect(chip(page, "0 answers")).toBeVisible();
  await expect(chip(page, "35 points")).toBeVisible();
  await expect(outcome(page)).toHaveText("");
  await expect(page.getByRole("button", { name: /^(back|previous)( question)?$/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Finish", exact: true })).toHaveCount(0);
  await say(page, "cherry");
  await expect(outcome(page)).toContainText("Rare");
  await expect(outcome(page)).toContainText("+50 points");
  await expect(chip(page, "85 points")).toBeVisible();

  // The same run after a reload, and in a second tab: the same question, count and points, from the server.
  await page.reload();
  await expect(heading(page, "Name a fruit")).toBeVisible();
  await expect(chip(page, "1 answer")).toBeVisible();
  await expect(chip(page, "85 points")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText(/^\d+ seconds left$/);
  const second = await page.context().newPage();
  await second.goto(page.url());
  await expect(heading(second, "Name a fruit")).toBeVisible();
  await expect(chip(second, "1 answer")).toBeVisible();
  await expect(chip(second, "85 points")).toBeVisible();
  await second.close();

  await page.getByRole("button", { name: "Next question", exact: true }).click();
  await expect(heading(page, "Name a color")).toBeVisible();
  await expect(chip(page, "Question 3 of 3")).toBeVisible();
  // Finish only here.
  await expect(page.getByText("Stuck? Move on. The clock comes with you.", { exact: true })).toHaveCount(0);
  await expect(page.getByText("Last question. Keep going until the clock runs out.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next question", exact: true })).toHaveCount(0);
  await say(page, "red");
  await expect(chip(page, "95 points")).toBeVisible();
  await page.getByRole("button", { name: "Finish", exact: true }).click();

  // The end: the points, the answers given and how many, each with its tier, and the time to the next puzzle.
  await expect(page.getByText("95 points", { exact: true })).toBeVisible();
  await expect(chip(page, "4 answers")).toBeVisible();
  await expect(answerBox(page)).toHaveCount(0);
  const rows = page.locator("#result").getByRole("listitem");
  await expect(page.locator("#result").getByRole("heading", { name: "Your answers" })).toBeFocused();
  await expect(rows.filter({ hasText: "Name an animal" })).toContainText("2 answers · 35 points");
  await expect(rows.filter({ hasText: "Name an animal" })).toContainText(/You gotCommondogUncommoncat/);
  await expect(rows.filter({ hasText: "Name a fruit" })).toContainText("You gotRarecherry");
  await expect(rows.filter({ hasText: "Name a color" })).toContainText("You gotCommonred");
  // What was missed, never what was given, and the rest counted: the list's size less the answers given and the ones shown.
  await expect(rows.filter({ hasText: "Name an animal" })).toContainText("You missedCommonbearUncommon");
  await expect(rows.filter({ hasText: "Name an animal" })).toContainText("and 4 more");
  await expect(rows.filter({ hasText: "Name a color" })).toContainText("and 3 more");
  await expect(page.locator("#result").getByRole("button", { name: "Share", exact: true })).toBeVisible();
  await expect(page.getByRole("timer")).toContainText("Next puzzle in");

  // A reload after the end shows the same end.
  await page.reload();
  await expect(page.getByText("95 points", { exact: true })).toBeVisible();
  await expect(chip(page, "4 answers")).toBeVisible();
}

test("a signed-in player plays a run on a clock from Start to the end", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "ck1");
  await page.goto(GAME.path);
  // Before the run: today's one card, the rules in four lines, Start and How to play, with no number typed into them.
  await expect(page.getByRole("heading", { name: GAME.name, exact: true })).toBeVisible();
  await expect(page.getByText("3 questions, one clock.")).toBeVisible();
  await expect(page.getByText("Every answer adds time.")).toBeVisible();
  await expect(page.getByText("Rarer answers add more time and more points.")).toBeVisible();
  await expect(page.getByText("Stuck? Go to the next question. The clock comes with you.", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "How to play" })).toBeVisible();
  await page.getByRole("button", { name: "How to play" }).click();
  await expect(page.getByRole("dialog", { name: "How to play" })).toContainText("One clock runs for the whole run.");
  await page.getByRole("button", { name: "Close", exact: true }).first().click();
  await playRun(page);
});

test("a guest plays a run on a clock from Start to the end", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  // The front page's card for the game, a clock day's too (M20 20n-7).
  await page.getByRole("region", { name: GAME.name, exact: true }).getByRole("link", { name: "Play", exact: true }).click();
  await expect(page).toHaveURL(/\/play$/);
  await expect(page.getByText("3 questions, one clock.")).toBeVisible();
  await playRun(page);
  // A guest's end has the peek at what an account adds, as the other games' have.
  await expect(page.getByRole("link", { name: "Make an account", exact: true })).toBeVisible();
});

// The run's start moved back in the database, so its clock has seconds left rather than minutes: the end comes by itself.
test("a run whose clock reaches zero shows its end without a tap", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "ck2");
  await page.goto(GAME.path);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await say(page, "dog");
  await expect(chip(page, "10 points")).toBeVisible();
  // The clock's 3 minutes and the 1.5 seconds the answer added are private.clock_start_ms and clock_added_ms: 175 seconds back leaves
  // 6.5 less the time since, so the page loads a run still in play and the end comes from its own count reaching zero.
  await DB.query("update private.run set started_at = started_at - interval '175 seconds' where user_id = (select id from auth.users where email = $1)", [
    `${RUN}-ck2@example.test`,
  ]);
  await page.reload();
  await expect(page.getByRole("timer")).toBeVisible();
  await expect(answerBox(page)).toBeVisible();
  // No tap, no reload: the count reaches zero, the page asks the server, and the end shows.
  await expect(page.getByRole("heading", { name: "Your answers", exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText("10 points", { exact: true })).toBeVisible();
  await expect(chip(page, "1 answer")).toBeVisible();
  await expect(answerBox(page)).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Next question", exact: true })).toHaveCount(0);
});

// A phone's keyboard covers the bottom of the screen, so the window is shortened as it would be with one open: the input and
// the last answer, both near the top of the play screen, are still inside the visible area.
test("with a phone keyboard open, the input and the last answer are inside the visible area", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "ck3");
  await page.goto(GAME.path);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(heading(page, "Name an animal")).toBeVisible();
  // 390 wide and about 500 high: a phone's 844 less a keyboard's height.
  await page.setViewportSize({ width: 390, height: 500 });
  for (const text of ["dog", "dogs", "zzz qqq"]) {
    await say(page, text);
    const visible = await page.evaluate(() => window.visualViewport!.height);
    for (const [name, locator] of [
      ["the input", answerBox(page)],
      ["the last answer", outcome(page)],
    ] as const) {
      const box = (await locator.boundingBox())!;
      expect(box.y, `${name} after ${text}`).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, `${name} after ${text}`).toBeLessThanOrEqual(visible);
    }
  }
});

// Typing faster than the server answers (the human, 2026-12-26: "sometimes ur previous answer lingers if u type too fast and
// press enter"): Enter empties the box at once, a second Enter waits its turn behind the first, what is being typed is left
// alone when the replies land, and answers that never reached the server are named and sent by the next Enter.
test("typing on while an answer is being sent keeps every answer apart", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "ck8");
  await page.goto(GAME.path);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(heading(page, "Name an animal")).toBeVisible();
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  const sent: string[] = [];
  await page.route("**/api/**/answer", async (route) => {
    sent.push(route.request().postDataJSON().text);
    await held;
    await route.continue();
  });
  await answerBox(page).pressSequentially("dog");
  await page.keyboard.press("Enter");
  await expect(answerBox(page)).toHaveValue("");
  await page.keyboard.type("cat");
  await page.keyboard.press("Enter");
  await expect(answerBox(page)).toHaveValue("");
  await page.keyboard.type("bea");
  // One at a time, in the order typed: the second is not sent until the first is answered.
  expect(sent).toEqual(["dog"]);
  await expect(page.getByRole("button", { name: "Next question", exact: true })).toBeDisabled();
  release();
  await expect(chip(page, "2 answers")).toBeVisible();
  expect(sent).toEqual(["dog", "cat"]);
  await expect(answerBox(page)).toHaveValue("bea");
  await expect(page.getByRole("button", { name: "Next question", exact: true })).toBeEnabled();

  // The connection drops with two answers entered: neither is lost, the box keeps what is typed since, and the next Enter
  // sends them all in order.
  await page.unroute("**/api/**/answer");
  await page.route("**/api/**/answer", async (route) => {
    await expect(answerBox(page)).toHaveValue("dogs");
    await answerBox(page).press("Enter");
    await route.abort();
  });
  await page.keyboard.type("r");
  await page.keyboard.press("Enter");
  await page.keyboard.type("dogs");
  await expect(outcome(page)).toHaveText("Not sent: bear, dogs. Press Enter to try again.");
  await expect(page.getByRole("alert").filter({ hasText: /./ })).toBeVisible();
  await page.unroute("**/api/**/answer");
  await page.keyboard.type("fish");
  await expect(answerBox(page)).toHaveValue("fish");
  await page.keyboard.press("Enter");
  await expect(chip(page, "4 answers")).toBeVisible();
  await expect(outcome(page)).toContainText("fish");
  await expect(answerBox(page)).toHaveValue("");
});

// A long run of answers (the human, 2026-12-26: "it doesnt fit in the little box thing", "lets have everythign line up
// properly"): the state the server sends is given more answers than the fixture's lists hold, and each stays inside its
// band in play; on the result the names stand in shared columns, given and missed alike.
const MANY = [
  ...["turquoise", "lavender", "crimson", "burgundy", "rainbow", "white", "black", "cyan", "magenta", "mustard", "teal", "navy blue", "chartreuse", "periwinkle", "ultramarine"].map((name) => ({ name, tier: "common", points: 10 })),
  ...["bone", "jade", "carrot orange", "wisteria", "teak", "azure", "sage green", "mediterranean blue-green"].map((name) => ({ name, tier: "uncommon", points: 25 })),
].map(({ name, ...rest }) => ({ index: 0, answer: { id: `many-${name}`, name }, addedMs: 1000, ...rest }));

test("many answers fit their bands in play and line up on the result", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/");
  await signInAndPick(page, "ck9");
  await page.goto(GAME.path);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(heading(page, "Name an animal")).toBeVisible();
  await page.route("**/api/**", async (route) => {
    if (route.request().method() !== "GET") return route.continue();
    const response = await route.fetch();
    const body = await response.json().catch(() => null);
    if (!body?.run?.answers) return route.fulfill({ response });
    await route.fulfill({ response, json: { ...body, run: { ...body.run, answers: MANY } } });
  });
  await page.reload();
  const stations = page.locator('[data-radio="station"]');
  await expect(stations).toHaveCount(MANY.length);
  const spilled = await stations.evaluateAll((els) =>
    els
      .filter((el) => {
        const [own, band] = [el.getBoundingClientRect(), el.closest("ul[aria-label='Your answers'] > li")!.getBoundingClientRect()];
        return own.bottom > band.bottom || own.right > band.right || own.top < band.top;
      })
      .map((el) => el.textContent),
  );
  expect(spilled).toEqual([]);

  await page.getByRole("button", { name: "Next question", exact: true }).click();
  await asked(page, "Name a fruit");
  await page.getByRole("button", { name: "Next question", exact: true }).click();
  await asked(page, "Name a color");
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  await expect(page.locator("#result")).toBeVisible();
  await page.reload();
  const row = page.locator("#result > ol > li").first();
  await expect(row.locator("[data-answer]").filter({ hasText: "turquoise" })).toBeVisible();
  // The left edges of the names, given and missed: no more of them than there are columns.
  const edges = await row.locator("[data-answer]").evaluateAll((els) => [...new Set(els.map((el) => Math.round(el.getBoundingClientRect().left)))].length);
  expect(edges).toBe(page.viewportSize()!.width > 700 ? 3 : 2);
  // Every tier's label starts at one edge and is one width.
  const labels = await row.locator("[data-tier]").evaluateAll((els) => [...new Set(els.map((el) => [el.getBoundingClientRect().left, el.getBoundingClientRect().width].map(Math.round).join()))]);
  expect(labels).toHaveLength(1);
  // Nothing runs past the card.
  expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
});

// Today's date as the share text writes it.
const shareDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

// Plays a run quickly: the text given on question 1, then Next, Next and Finish. Leaves the result showing.
async function quickRun(page: Page, onFirst: string[]): Promise<void> {
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await finishClockRun(page, onFirst);
  await expect(page.getByRole("heading", { name: "Your answers", exact: true })).toBeVisible();
}

// What a question's row says, as the text the page holds.
const rowText = (page: Page, prompt: string) => page.locator("#result").getByRole("listitem").filter({ hasText: prompt }).first().innerText();

test("two players see the same missed answers, and Share copies the run as squares", { tag: "@visual" }, async ({ browser }) => {
  const first = await (await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  const second = await (await browser.newContext()).newPage();
  await first.goto("/");
  await signInAndPick(first, "ck4");
  await first.goto(GAME.path);
  await second.goto("/");
  await signInAndPick(second, "ck5");
  await second.goto(GAME.path);

  // The first player gives dog and cat; the second gives nothing.
  await quickRun(first, ["dog", "cat"]);
  await quickRun(second, []);

  // Questions 2 and 3: nobody gave anything, so the nine are the same words for both. Common and uncommon in the day's order,
  // whichever that is; the rare ones in the day's own (the fixture's: cherry, then the extras it carries); the rest counted.
  for (const prompt of ["Name a fruit", "Name a color"]) expect(await rowText(first, prompt)).toBe(await rowText(second, prompt));
  const fruit = await rowText(first, "Name a fruit");
  expect(fruit).toMatch(/Common\s*(apple\s+banana|banana\s+apple)/);
  expect(fruit).toMatch(/Uncommon\s*(kiwi\s+mango|mango\s+kiwi)/);
  expect(fruit).toMatch(/Rare\s*cherry\s+plum\s+peach/);
  expect(fruit).toContain("and 3 more");
  // Question 1: the one who gave dog is shown bear as the only common answer missed; the other is shown both.
  expect(await rowText(first, "Name an animal")).toMatch(/Common\s*bear\s/);
  expect(await rowText(second, "Name an animal")).toMatch(/Common\s*(bear\s+dog|dog\s+bear)/);

  // Share copies the score and a line of squares per question, no answer; then the page's own link.
  await first.locator("#result").getByRole("button", { name: "Share", exact: true }).click();
  await expect(first.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
  const copied = await first.evaluate(() => navigator.clipboard.readText());
  // (Windows' clipboard turns each line break into two characters.)
  expect(copied.split(/\r?\n/).slice(0, 4)).toEqual([`Plor ${GAME.name}, ${shareDay(day.created)}: 35 points`, "1 🟩🟦", "2", "3"]);
  expect(copied).not.toMatch(/dog|cat/i);
});

// Friends today with two real browsers (docs/milestones/M29-declutter.md): a row is the friend's picture, name and an icon a
// game, lit with no reload once they finish it, whether or not the watcher has played; no points and no answer reach the
// card, and the whole row opens their profile.
test("a friend's row lights a game's icon as they finish it, shows no points, and opens their profile", { tag: "@visual" }, async ({ browser, page: watcher }) => {
  test.slow();
  const player = await (await browser.newContext()).newPage();
  const frames: string[] = [];
  watcher.on("websocket", (ws) => {
    if (ws.url().includes("/realtime/v1")) ws.on("framereceived", (f) => void frames.push(String(f.payload)));
  });
  await watcher.goto("/friends");
  await signInAndPick(watcher, "kw");
  await player.goto("/friends");
  await signInAndPick(player, "kp");
  await befriend(player, "kp", watcher, "kw");
  const playerName = `kp${RUN}`;

  await openBoard(watcher);
  const card = watcher.getByRole("region", { name: "Friends today" });
  const row = card.locator(":scope > ul > li").filter({ hasText: playerName });
  await expect(row).toHaveText(playerName);
  await expect(row.getByRole("img", { name: "No game finished yet", exact: true })).toBeVisible();

  await player.goto(GAME.path);
  await player.getByRole("button", { name: "Start", exact: true }).click();
  await say(player, "dog");
  await say(player, "cat");
  await player.getByRole("button", { name: "Next question", exact: true }).click();
  // Started and scoring: still not finished, so no icon is lit.
  await expect(row.getByRole("img", { name: "No game finished yet", exact: true })).toBeVisible();
  await player.getByRole("button", { name: "Next question", exact: true }).click();
  await player.getByRole("button", { name: "Finish", exact: true }).click();
  const finished = row.getByRole("img", { name: `Finished ${GAME.name}`, exact: true });
  await expect(finished).toBeVisible();

  // The board as the server gives it says the same, and no frame that reached the watcher names an answer.
  await openBoard(watcher);
  await expect(finished).toBeVisible();
  await expect(card).not.toContainText(/point|Playing|Not yet/);
  expect(frames.join("\n")).not.toMatch(/\b(dog|cat)\b/i);

  // The row is one link and nothing else, on one line, 44px to press, inside the page's width.
  await expect(row.getByRole("link")).toHaveCount(1);
  await expect(row.getByRole("button")).toHaveCount(0);
  const box = (await row.getByRole("link").boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeLessThan(70);
  expect(await watcher.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  // Pressed at its icons, the far end from the name, it opens the friend's page.
  await finished.click();
  await expect(watcher).toHaveURL(new RegExp(`/u/${playerName}$`));
});
