// The site's one drop-down (src/app/dropdown.tsx; docs/milestones/M42-menus-and-group-page.md, 42b), on /admin/kit, where it
// holds the same four choices for everyone: by mouse, by keyboard, and at the narrowest phone.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { localStack } from "../scripts/slot.ts";
import { RUN, signInAndPick } from "./players";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

test("a drop-down opens, moves, picks and closes, by mouse and by keyboard", { tag: "@visual" }, async ({ page }) => {
  const who = page.viewportSize()!.width < 768 ? "ddp" : "ddd";
  await page.goto("/friends");
  await signInAndPick(page, who);
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${who}@example.test`]);
  await page.goto("/admin/kit");
  const button = page.getByRole("combobox", { name: "Pick one" });
  const list = page.getByRole("listbox", { name: "Pick one" });
  const options = list.getByRole("option");
  // The choice the keyboard is on, as a screen reader is told it.
  const on = async () => {
    const id = (await button.getAttribute("aria-activedescendant"))!;
    return page.locator(`[id="${id}"]`).textContent();
  };
  await expect(button).toHaveText("First");
  await expect(button).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("combobox", { name: "Disabled dropdown" })).toBeDisabled();

  // Mouse: opens under its button, inside the window, each choice 44px tall; a pick closes it, and so does a press outside.
  await button.click();
  await expect(options).toHaveText(["First", "Second With a line under it", "Third", "New one"]);
  await expect(options.first()).toHaveAttribute("aria-selected", "true");
  // Its laid-out height: the list is still sliding down, and a box measured on the way can come out a hair under (43.99997).
  for (const option of await options.all()) expect(await option.evaluate((el) => (el as HTMLElement).offsetHeight)).toBeGreaterThanOrEqual(44);
  await expect(options.last()).toBeInViewport({ ratio: 1 });
  await options.nth(1).click();
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText("Second");
  await button.click();
  await page.getByRole("heading", { name: "Dropdown", exact: true }).click();
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText("Second");

  // Keyboard: the focus stays on the button (APG, Combobox).
  await button.focus();
  await page.keyboard.press("ArrowDown");
  await expect(list).toBeVisible();
  expect(await on()).toBe("Second With a line under it");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  expect(await on()).toBe("New one");
  await page.keyboard.press("ArrowDown");
  expect(await on()).toBe("First");
  await page.keyboard.press("End");
  expect(await on()).toBe("New one");
  await page.keyboard.press("Home");
  expect(await on()).toBe("First");
  await page.keyboard.press("t");
  expect(await on()).toBe("Third");
  await page.keyboard.press("Escape");
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText("Second");
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(list).toBeVisible();
  await page.keyboard.press("t");
  await page.keyboard.press("Enter");
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText("Third");
  await expect(button).toBeFocused();
  await page.keyboard.press("Space");
  await expect(list).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(list).toHaveCount(0);
  await expect(button).toHaveText("Third");

  // A list long enough to scroll keeps the focus on its button too, so Tab still closes it.
  await button.press("Enter");
  await list.evaluate((ul) => (ul.style.maxHeight = "80px"));
  await page.keyboard.press("End");
  await expect(options.last()).toBeInViewport();
  await page.keyboard.press("Tab");
  await expect(list).toHaveCount(0);

  // Open on the narrowest phone, the page isn't wider than the screen.
  await page.setViewportSize({ width: 320, height: 640 });
  await button.click();
  await expect(options.last()).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
