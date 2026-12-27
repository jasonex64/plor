// 14b-20, comments and Undo (docs/milestones/M14-14b-20-comments-and-undo.md): a comment that can't be posted is
// stopped at Post with the reason, a count shows as they type, and signing out sends a held post first,
// staying signed in to say so when that fails.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";
import { RUN, signInAndPick, playToEnd, commentBox, postButton } from "./players";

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

// Signed in with today's run over, on Today with the feed's comment box.
async function ready(page: Page, name: string) {
  await page.goto("/");
  await signInAndPick(page, name);
  await playToEnd(page);
  await expect(page.locator("#result")).toBeVisible();
  await page.goto("/");
  // The Feed's Post button, which opens the writing box (M26).
  await expect(page.getByRole("region", { name: "Feed" }).getByRole("button", { name: "Post", exact: true })).toBeVisible();
}

const comments = (name: string) =>
  DB.query("select body from private.comment c join auth.users u on u.id = c.user_id where u.email = $1", [`${RUN}-${name}@example.test`]).then((r) => r.rows.map((x) => x.body));

test("a comment of only spaces, or over 280 characters, is stopped at Post with the reason, and nothing is sent", async ({ page }) => {
  await ready(page, "ub");
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/api/comments") posts.push(r.url());
  });
  const box = await commentBox(page);
  await box.fill("    ");
  await postButton(page).click();
  await expect(page.getByText("Write something first")).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);

  // 281 characters as the database counts them: an emoji is one.
  await box.fill(`😀${"a".repeat(280)}`);
  await postButton(page).click();
  await expect(page.getByText("280 characters at most")).toBeVisible();
  await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(posts).toEqual([]);
});

test("the count shows from the first letter, counting an emoji as one, and past the limit turns red and says how many too many", { tag: "@visual" }, async ({ page }, { project }) => {
  await ready(page, `uc${project.name[0]}`);
  const box = await commentBox(page);
  const count = page.getByText(/^\d+ \/ 280$/);
  // What a screen reader hears: nothing until 20 are left.
  const heard = page.getByRole("dialog").getByRole("status");
  await expect(count).toHaveText("0 / 280");
  await box.pressSequentially("hey");
  await expect(count).toBeInViewport();
  await expect(count).toHaveText("3 / 280");
  await box.fill("a".repeat(259));
  await expect(count).toHaveText("259 / 280");
  await expect(heard).toHaveText("");
  await box.fill(`😀${"a".repeat(259)}`);
  await expect(count).toHaveText("260 / 280");
  await expect(heard).toHaveText("20 left");
  await box.fill(`😀${"a".repeat(282)}`);
  await expect(count).toHaveText("283 / 280");
  await expect(heard).toHaveText("3 too many");
  const danger = await page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--danger)";
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  });
  expect(await count.evaluate((el) => getComputedStyle(el).color)).toBe(danger);
  // 280 exactly posts.
  await box.fill(`😀${"a".repeat(279)}`);
  await expect(count).toHaveText("280 / 280");
  await postButton(page).click();
  await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
});

test("signing out sends a held post first, waits for its answer, and signs out once for two taps", async ({ page }) => {
  await ready(page, "us");
  const order: string[] = [];
  // The post's answer is slowed, so a sign-out that didn't wait for it would start first.
  await page.route("**/api/comments", async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    await new Promise((r) => setTimeout(r, 1500));
    await route.continue();
    order.push("post answered");
  });
  page.on("request", (r) => {
    if (r.method() === "POST" && new URL(r.url()).pathname === "/api/auth/sign-out") order.push("sign-out");
  });
  await (await commentBox(page)).fill("Sent before I go.");
  await postButton(page).click();
  await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).filter({ visible: true }).click();
  // Two taps at once.
  await page.getByRole("dialog", { name: "Settings" }).getByRole("button", { name: "Sign out" }).evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  // Signed out on Today's address: the front page's Sign in button (M18, answer 32; M20 20n-7, answer 99).
  await expect(page.getByRole("link", { name: "Sign in to see how your friends did", exact: true })).toBeVisible();
  expect(order).toEqual(["post answered", "sign-out"]);
  expect(await comments("us")).toEqual(["Sent before I go."]);
});

test("when that send fails, the player stays signed in and chooses", async ({ page }) => {
  await ready(page, "uf");
  await page.route("**/api/comments", (route) => (route.request().method() === "POST" ? route.abort("failed") : route.continue()));
  await (await commentBox(page)).fill("This one won't go.");
  await postButton(page).click();
  await page.getByRole("button", { name: "Settings" }).filter({ visible: true }).click();
  const sheet = page.getByRole("dialog", { name: "Settings" });
  await sheet.getByRole("button", { name: "Sign out" }).click();
  await expect(sheet.getByText("Your post didn't send. Try again, or sign out without it.")).toBeVisible();
  // Still signed in: the sheet still holds the account.
  await expect(sheet.getByRole("button", { name: "Try again" })).toBeVisible();
  await sheet.getByRole("button", { name: "Sign out without it" }).click();
  // Signed out on Today's address: the front page's Sign in button (M18, answer 32; M20 20n-7, answer 99).
  await expect(page.getByRole("link", { name: "Sign in to see how your friends did", exact: true })).toBeVisible();
  expect(await comments("uf")).toEqual([]);
});
