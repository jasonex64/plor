// node check.mjs <folder for pictures>: buys and wears frames in the mock and fails unless the total, the buttons and the board
// follow docs/milestones/M34-dabloons.md, 34d, then takes the pictures.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2], page = `file://${fileURLToPath(new URL("index.html", import.meta.url))}`;
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let failed = 0;
const is = (what, got, want) => {
  if (got !== want) failed++;
  console.log(got === want ? "ok  " : "FAIL", what, got, got === want ? "" : `(want ${want})`);
};
const tab = await browser.newPage({ viewport: { width: 1280, height: 900 } });
tab.on("pageerror", (e) => is("page error", e.message, ""));
await tab.goto(page);
const total = () => tab.locator("#total").innerText();
is("frames in the shop", await tab.locator(".good").count(), 8);
is("legendary out of reach", await tab.locator("button:disabled").count(), 3);
await tab.click("[data-buy=vines]");
is("the first press asks", await total(), "1,100");
await tab.click("[data-buy=vines]");
is("the second buys", await total(), "350");
is("worn at once", await tab.getByRole("button", { name: "Wearing" }).count(), 1);
is("what's left can't buy a rare", await tab.locator("button:disabled").count(), 5);
await tab.click("#pages [data-go=board]");
is("on the board", await tab.locator(".you.f-vines").count(), 1);
await tab.click("#pages [data-go=shop]");
await tab.getByRole("button", { name: "Wearing" }).click();
await tab.click("#pages [data-go=me]");
is("taken off", await tab.locator(".main .f-plain").count(), 1);
await tab.close();
await Promise.all(
  [["shop-phone", 390, "paper", "shop"], ["shop-computer", 1280, "paper", "shop", true], ["board-phone", 390, "paper", "board"], ["board-night", 390, "night", "board"], ["me-pane", 720, "moonlit", "me"]].map(async ([name, width, theme, go, wide]) => {
    const tab = await browser.newPage({ viewport: { width, height: 1300 }, deviceScaleFactor: 2 });
    await tab.goto(page);
    await tab.click(`[data-to=${theme}]`);
    if (wide) await tab.click("#computer");
    await tab.click("[data-buy=neon]");
    await tab.click("[data-buy=neon]");
    await tab.click(`#pages [data-go=${go}]`);
    is(`no sideways scroll, ${name}`, await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await tab.waitForTimeout(600);
    if (go === "shop") await tab.locator("#main").evaluate((el) => el.scrollTo(0, 420));
    await tab.locator("#app").screenshot({ path: `${out}/${name}.png` });
    await tab.close();
  }),
);
await browser.close();
process.exit(failed ? 1 : 0);
