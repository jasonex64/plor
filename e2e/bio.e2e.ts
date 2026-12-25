// A bio (docs/milestones/M38-bios.md): written, refused, changed and cleared on Me, and read by a stranger on the profile.
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { BIO_MAX_LENGTH } from "../src/config/tunables";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

const noSideScroll = (page: Page) => expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);

test("a player writes a bio on Me, a stranger reads it on their profile, and an empty one clears it", { tag: "@visual" }, async ({ page, browser }, { project }) => {
  test.slow(); // two sign-ins
  const [writer, reader] = [`bw${project.name[0]}`, `br${project.name[0]}`];
  await page.goto("/me");
  await signInAndPick(page, writer);
  const form = page.getByRole("form", { name: "Your bio" });
  const box = form.getByRole("textbox", { name: "Your bio" });
  const save = form.getByRole("button", { name: "Save" });

  // Too long: the count says by how much, and the refusal keeps the text.
  await page.getByRole("button", { name: "Add a bio" }).click();
  await expect(box).toBeFocused();
  await box.fill("w".repeat(BIO_MAX_LENGTH + 3));
  await expect(form.getByRole("status")).toHaveText("3 too many");
  await save.click();
  await expect(form.getByRole("alert")).toHaveText(`A bio is up to ${BIO_MAX_LENGTH} characters of plain text.`);
  await box.fill("well fuck");
  await save.click();
  await expect(form.getByRole("alert")).toHaveText("There's a word in that we don't allow. Change it and save again.");
  await expect(box).toHaveValue("well fuck");

  // The longest bio, with no space to break at, saved with Enter: it wraps, and the keyboard's place is back on the button.
  const long = "w".repeat(BIO_MAX_LENGTH);
  await box.fill(long);
  await box.press("Enter");
  await expect(form).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Edit bio" })).toBeFocused();
  await expect(page.getByText(long)).toBeVisible();
  await noSideScroll(page);

  const bio = `<b>Maps</b>, rivers & bad puns ${RUN}`;
  await page.getByRole("button", { name: "Edit bio" }).click();
  await expect(box).toHaveValue(long);
  await box.fill(bio);
  await save.click();
  await expect(page.getByText(bio)).toBeVisible();

  // A stranger reads it as plain text, with nothing to edit.
  const other = await (await browser.newContext()).newPage();
  await other.goto("/friends");
  await signInAndPick(other, reader);
  await other.goto(`/u/${writer}${RUN}`);
  await expect(other.getByText(bio)).toBeVisible();
  await expect(other.getByRole("button", { name: /bio/ })).toHaveCount(0);

  await page.reload();
  await page.getByRole("button", { name: "Edit bio" }).click();
  await box.fill("");
  await save.click();
  await expect(page.getByRole("button", { name: "Add a bio" })).toBeFocused();
  await expect(page.getByText(bio)).toHaveCount(0);
  await other.reload();
  await expect(other.getByRole("heading", { level: 2, name: `${writer}${RUN}` })).toBeVisible();
  await expect(other.getByText(bio)).toHaveCount(0);
});
