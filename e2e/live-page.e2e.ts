// The Live page (docs/milestones/M33-33h-live-rows.md): the room code's line, a row a game, and each game's How to play. It is
// the same signed out, so nobody signs in here; the rooms themselves are live-rooms.e2e.ts's and planted.e2e.ts's.
import { expect, test, type Page } from "@playwright/test";

const GAMES = [
  { name: "Biggest Fan", first: "Rank your top five, plus one thing you hate.", last: "Last round: stack them from loved to hated." },
  { name: "Planted", first: "You get a secret word.", last: "Weirder words pay more." },
];
const row = (page: Page, name: string) => page.getByRole("region", { name, exact: true });

test("a row a game, one under the other, each as wide as the page's column, its title read out as its name", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/live");
  const boxes = [];
  for (const { name } of GAMES) {
    await expect(row(page, name).getByRole("heading", { name, exact: true })).toBeVisible();
    boxes.push((await row(page, name).boundingBox())!);
  }
  const [fan, planted] = boxes;
  expect(planted.y).toBeGreaterThan(fan.y + fan.height);
  const column = (await page.getByRole("region", { name: "Join a room" }).boundingBox())!;
  expect([fan.x, fan.width, planted.x, planted.width]).toEqual([column.x, column.width, column.x, column.width]);
  // The code is above both.
  expect(fan.y).toBeGreaterThanOrEqual(column.y + column.height);
  // Nothing drawn inside a row reaches past what the row shows of it: a title or a button cut off is a break.
  for (const { name } of GAMES) {
    const shown = (await row(page, name).boundingBox())!;
    for (const part of [row(page, name).getByRole("heading").locator("> *").first(), row(page, name).getByRole("button", { name: "How to play" })]) {
      const box = (await part.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(shown.x);
      expect(box.x + box.width).toBeLessThanOrEqual(shown.x + shown.width);
    }
  }
});

test("Join waits for four letters, cleans what is typed and opens the room, by keyboard alone", { tag: "@visual" }, async ({ page }) => {
  await page.goto("/live");
  const code = page.getByLabel("Room code", { exact: true });
  const join = page.getByRole("button", { name: "Join", exact: true });
  await expect(join).toBeDisabled();
  await code.focus();
  await page.keyboard.type("kx1z");
  await expect(code).toHaveValue("KXZ");
  await expect(join).toBeDisabled();
  await page.keyboard.type("b");
  await expect(join).toBeEnabled();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/live\/KXZB$/);
});

for (const { name, first, last } of GAMES) {
  test(`${name}'s How to play opens from the keyboard, steps through four pictures and gives focus back`, { tag: "@visual" }, async ({ page }) => {
    await page.goto("/live");
    const open = row(page, name).getByRole("button", { name: "How to play" });
    const panel = page.getByRole("dialog", { name: "How to play" });
    await open.focus();
    await page.keyboard.press("Enter");
    // A picture's own drawn letters come before the step's words.
    await expect(panel.getByRole("group", { name: "1 of 4" })).toContainText(first);
    await expect(panel.getByRole("group", { name: "1 of 4" }).locator("svg").first()).toBeVisible();
    for (let i = 0; i < 3; i++) await panel.getByRole("button", { name: "Next" }).click();
    await expect(panel.getByRole("group", { name: "4 of 4" })).toContainText(last);
    await panel.getByRole("button", { name: "Close" }).last().click();
    await expect(panel).toBeHidden();
    await expect(open).toBeFocused();
    await open.click();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(open).toBeFocused();
  });
}

test("with reduced motion nothing on the page moves", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/live");
  await expect(row(page, "Planted")).toBeVisible();
  const running = () => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length);
  await expect.poll(running).toBe(0);
  // And they do without it, so the count above means something.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(running).toBeGreaterThan(0);
});
