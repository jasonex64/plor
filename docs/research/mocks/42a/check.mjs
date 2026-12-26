// node check.mjs <mock.html> <folder for pictures>: works the mock by mouse and keyboard and fails unless the menus and both layouts do
// what the ticket says (docs/milestones/M42-menus-and-group-page.md), then takes the pictures.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [html, out] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let failed = 0;
const is = (what, got, want) => {
  if (got !== want) failed++;
  console.log(got === want ? "ok  " : "FAIL", what, got, got === want ? "" : `(want ${want})`);
};
const tab = await browser.newPage({ viewport: { width: 1280, height: 900 } });
tab.setDefaultTimeout(4000);
tab.on("pageerror", (e) => is("page error", e.message, ""));
await tab.goto(`file://${html}`);
const name = tab.locator("#nm button");
await name.click();
is("the groups and New group", await tab.getByRole("option").count(), 4);
await tab.keyboard.press("ArrowDown");
await tab.keyboard.press("Enter");
is("arrow and Enter switch", await name.innerText(), "Book Club");
is("focus stays", await tab.evaluate(() => document.activeElement.closest("#nm") !== null), true);
await tab.keyboard.press("Enter");
await tab.keyboard.press("Escape");
is("Escape closes", await tab.getByRole("listbox").count(), 0);
await name.click();
await tab.click("#say");
is("a press outside closes", await tab.getByRole("listbox").count(), 0);
await name.click();
await tab.getByRole("option", { name: "New group" }).click();
await tab.fill("#dn", "Night owls");
await tab.getByRole("button", { name: "Create group" }).click();
is("a new group opens", await name.innerText(), "Night owls");
await tab.locator("#mo button").click();
await tab.getByRole("menuitem", { name: "Rename group" }).click();
await tab.fill("#dn", "Owls");
await tab.getByRole("button", { name: "Save" }).click();
is("renamed", await name.innerText(), "Owls");
await tab.click("label:has(#look-b)");
await tab.click("[data-g=a]");
is("a pill switches", await tab.locator(".title").innerText(), "testgroup1");
await tab.close();
for (const [file, width, look, theme, open] of [["now-phone", 390, "now", "cheesecake"], ["a-phone", 390, "a", "cheesecake"], ["a-phone-open", 390, "a", "cheesecake", "#nm button"], ["a-options-night", 390, "a", "night", "#mo button"], ["b-phone", 390, "b", "cheesecake"], ["a-computer", 1280, "a", "paper", "#d-round button"], ["b-pane", 700, "b", "paper", "#d-board button"], ["a-narrow", 320, "a", "paper", "#nm button"]]) {
  const t = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2 });
  await t.goto(`file://${html}`);
  await t.click(`label:has(#look-${look})`);
  await t.click(`label:has(#theme-${theme})`);
  if (open) await t.click(open);
  await t.waitForTimeout(400);
  is(`no sideways scroll, ${file}`, await t.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  await t.screenshot({ path: `${out}/${file}.png`, fullPage: file === "b-pane" });
  await t.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
