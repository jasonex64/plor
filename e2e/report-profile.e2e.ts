// Reporting a profile (docs/milestones/M39-report-a-profile.md): a stranger reports it from the profile, and an admin clears its
// display name and bio on the Reports page.
import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

test("a player reports a profile, and an admin clears it", { tag: "@visual" }, async ({ page, browser }, { project }) => {
  test.slow(); // two sign-ins
  const [rude, reader] = [`pw${project.name[0]}`, `pr${project.name[0]}`];
  const other = await (await browser.newContext()).newPage();
  await other.goto("/friends");
  await signInAndPick(other, rude);
  const bio = `a rude bio ${RUN}`;
  await DB.query("update private.profile set display_name = 'Rude', bio = $2 where username = $1", [`${rude}${RUN}`, bio]);

  await page.goto("/friends");
  await signInAndPick(page, reader);
  await page.goto(`/u/${rude}${RUN}`);
  const card = page.getByRole("region", { name: "You and this player" });
  const button = card.getByRole("button", { name: "Report profile" });

  // It asks first: No reports nothing.
  let asked = "";
  page.once("dialog", (dialog) => ((asked = dialog.message()), void dialog.dismiss()));
  await button.click();
  expect(asked).toBe("Report Rude's profile? An admin will look at it. They won't be told you did.");
  await expect(button).toBeVisible();
  page.once("dialog", (dialog) => void dialog.accept());
  await button.click();
  await expect(card.getByText("You reported this profile. An admin will look at it.")).toBeVisible();
  await expect(button).toHaveCount(0);

  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${reader}@example.test`]);
  await page.goto("/admin/reports");
  const row = page.getByRole("region", { name: "Reported profiles" }).getByRole("listitem").filter({ hasText: bio });
  await expect(row).toContainText("1 report, first");
  await expect(row).toContainText("Display name: Rude");
  await row.getByRole("button", { name: "Clear…" }).click();
  await row.getByRole("group", { name: "Confirm clear" }).getByRole("button", { name: "Clear", exact: true }).click();
  await expect(row).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Decisions" }).getByRole("row").filter({ hasText: bio })).toContainText("Profile cleared");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  // Reported again, if it needs to be: the button is back, and the name and bio are gone.
  await page.goto(`/u/${rude}${RUN}`);
  await expect(page.getByRole("heading", { level: 2, name: `${rude}${RUN}` })).toBeVisible();
  await expect(page.getByText(bio)).toHaveCount(0);
  await expect(button).toBeVisible();
});
