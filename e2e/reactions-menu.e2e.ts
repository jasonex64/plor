// 14b-13, the reactions behind a ⋯ menu (docs/milestones/M14-14b-13-reactions-menu.md): a comment
// shows only the reactions people used, as small text with yours tinted; a ⋯ at its top right opens a popover of the
// five emoji and Delete or Report, which closes on a pick, Escape, a press outside, focus leaving or another ⋯ opening
// (WAI-ARIA APG Disclosure).
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { REACTIONS } from "../src/config/tunables";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";
import { RUN, sent, signInAndPick, befriend, playToEnd, commentBox, postButton } from "./players";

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

async function caught(page: Page) {
  await page.goto("/");
  await playToEnd(page);
  await expect(page.getByText("0 points", { exact: true })).toBeVisible();
}

async function comment(page: Page, body: string) {
  await page.goto("/");
  await (await commentBox(page)).fill(body);
  await postButton(page).click();
  await sent(page, "/api/comments");
}

const box = async (el: Locator) => (await el.boundingBox())!;
const soft = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.backgroundColor = "var(--soft)";
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  });

test("reactions sit behind each comment's ⋯, and its popover closes the APG disclosure's way", async ({ browser }) => {
  test.slow();
  const friend = await (await browser.newContext({ viewport: PHONE, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  await friend.goto("/friends");
  await signInAndPick(friend, "ra");
  const page = await (await browser.newContext({ viewport: PHONE })).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "rb");
  await befriend(page, "rb", friend, "ra");
  await caught(friend);
  await caught(page);
  await comment(friend, "Theirs, first.");
  await comment(page, "Mine, second.");

  await page.goto("/");
  const feed = page.getByRole("region", { name: "Feed" });
  const theirs = feed.getByRole("article").filter({ hasText: "Theirs, first." });
  const mine = feed.getByRole("article").filter({ hasText: "Mine, second." });
  await expect(mine).toBeVisible();

  // At rest: no emoji button anywhere, and a comment nobody reacted to has nothing under its words.
  for (const emoji of REACTIONS) await expect(page.getByRole("button", { name: emoji })).toHaveCount(0);
  expect(await theirs.locator("p").evaluate((p) => p.nextElementSibling)).toBeNull();

  // The ⋯: at the top right, 44px, named for whose comment it is, closed.
  const more = theirs.getByRole("button", { name: `Actions for ra${RUN}'s comment` });
  await expect(more).toHaveAttribute("aria-expanded", "false");
  // Hidden until its row is hovered (inbox #270): opacity, so it keeps its space and stays named in the tree.
  const opacity = () => more.evaluate((el) => getComputedStyle(el).opacity);
  await page.mouse.move(0, 0);
  await expect.poll(opacity).toBe("0");
  await theirs.locator("p").hover();
  await expect.poll(opacity).toBe("1");
  const dots = await box(more);
  const words = await box(theirs.locator("p"));
  const row = await box(theirs);
  expect(dots.width).toBeGreaterThanOrEqual(44);
  expect(dots.height).toBeGreaterThanOrEqual(44);
  // The words have the row's whole width, under the name and the ⋯ (M48).
  expect(words.y).toBeGreaterThanOrEqual(dots.y + dots.height);
  expect(words.x + words.width).toBeGreaterThan(dots.x);
  expect(row.x + row.width - (dots.x + dots.width)).toBeLessThan(16);

  // Open: the five emoji, none yours yet, each 44px, then Report (someone else's comment), and no counts.
  await more.click();
  await expect(more).toHaveAttribute("aria-expanded", "true");
  const emojis = theirs.getByRole("group", { name: "Reactions" }).getByRole("button");
  await expect(emojis).toHaveText([...REACTIONS]);
  for (const emoji of REACTIONS) await expect(emojis.locator(`svg[data-emote="${emoji}"]`)).toBeVisible();
  // Measured once it has popped in: mid-pop it's scaled down (kit .pop).
  const popover = emojis.first().locator("xpath=ancestor::*[@id][1]");
  await popover.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  for (const b of await emojis.all()) {
    await expect(b).toHaveAttribute("aria-pressed", "false");
    const size = await box(b);
    expect(Math.min(size.width, size.height)).toBeGreaterThanOrEqual(44);
  }
  const report = theirs.getByRole("button", { name: "Report", exact: true });
  expect((await box(report)).height).toBeGreaterThanOrEqual(44);
  await expect(theirs.getByRole("button", { name: "Delete", exact: true })).toHaveCount(0);
  // Right edges aligned, directly under the ⋯ (approved placement), or over it where the screen ends first (M48).
  const [panel, open] = [await box(popover), await box(more)];
  expect(Math.abs(panel.x + panel.width - (open.x + open.width))).toBeLessThan(1);
  const under = open.y + open.height + panel.height <= (await box(page.getByRole("navigation", { name: "Main" }))).y;
  expect(Math.abs(under ? panel.y - (open.y + open.height) : panel.y + panel.height - open.y)).toBeLessThan(1);
  // Nothing scrolls sideways on a phone with it open.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Escape closes it, back on the ⋯.
  await page.keyboard.press("Escape");
  await expect(emojis).toHaveCount(0);
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await expect(more).toBeFocused();

  // Enter opens it; Tab goes through its five emoji and Report; one more Tab leaves it, and it closes.
  await page.keyboard.press("Enter");
  await expect(emojis).toHaveCount(5);
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  await expect(report).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(emojis).toHaveCount(0);

  // A press outside closes it.
  await more.click();
  await expect(emojis).toHaveCount(5);
  await page.getByRole("heading", { name: "Feed" }).click();
  await expect(emojis).toHaveCount(0);

  // Your own comment's ⋯ holds Delete, not Report; opening another ⋯ closes the first. (An open popover lies over the row
  // below it, and the feed lists newest first, so yours is the row above: the lower ⋯ is opened first.)
  // On a taller screen, where a ⋯ has the room to open under itself (M48).
  await page.setViewportSize({ width: PHONE.width, height: 1200 });
  const mineMore = mine.getByRole("button", { name: `Actions for rb${RUN}'s comment` });
  const del = mine.getByRole("button", { name: "Delete", exact: true });
  await more.click();
  await expect(emojis).toHaveCount(5);
  await mineMore.click();
  await expect(del).toBeVisible();
  await expect(mine.getByRole("button", { name: "Report", exact: true })).toHaveCount(0);
  await expect(emojis).toHaveCount(0);
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("Escape");
  await expect(del).toHaveCount(0);

  // A pick reacts, closes the popover back on the ⋯, says so with Undo, and the summary shows it, tinted as yours, in
  // 13px, popping in.
  await more.click();
  await theirs.getByRole("button", { name: "😂" }).click();
  await expect(emojis).toHaveCount(0);
  await expect(more).toBeFocused();
  await expect(page.getByRole("status").filter({ has: page.getByRole("button", { name: "Undo" }) })).toContainText("😂 added");
  const laugh = theirs.getByText(/^😂 1/);
  await expect(laugh).toHaveText("😂 1, yours");
  // Drawn, not the device's emoji (src/app/emotes.tsx), there and in the toast.
  await expect(laugh.locator('svg[data-emote="😂"]')).toBeVisible();
  await expect(page.getByRole("status").locator('svg[data-emote="😂"]')).toBeVisible();
  expect(await laugh.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(await soft(page));
  expect(await laugh.evaluate((el) => getComputedStyle(el).fontSize)).toBe("13px");
  expect(await laugh.locator("span").first().evaluate((el) => getComputedStyle(el).animationName)).not.toBe("none");
  await sent(page, "/api/reactions");
  // Reopened, yours is pressed.
  await more.click();
  await expect(theirs.getByRole("button", { name: "😂" })).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
});

test("under reduced motion the popover doesn't pop in", async ({ browser }) => {
  const friend = await (await browser.newContext({ viewport: PHONE, permissions: ["clipboard-read", "clipboard-write"] })).newPage();
  await friend.goto("/friends");
  await signInAndPick(friend, "rc");
  const page = await (await browser.newContext({ viewport: PHONE, reducedMotion: "reduce" })).newPage();
  await page.goto("/friends");
  await signInAndPick(page, "rd");
  await befriend(page, "rd", friend, "rc");
  await caught(friend);
  await caught(page);
  await comment(friend, "Hold still.");
  await page.goto("/");
  const theirs = page.getByRole("region", { name: "Feed" }).getByRole("article").filter({ hasText: "Hold still." });
  await theirs.getByRole("button", { name: `Actions for rc${RUN}'s comment` }).click();
  const panel = theirs.getByRole("group", { name: "Reactions" }).locator("xpath=ancestor::*[@id][1]");
  expect(await panel.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});
