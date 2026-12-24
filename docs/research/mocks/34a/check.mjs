// node check.mjs <folder for pictures>: plays the mock and fails unless every pop-up and total is the one the ticket gives
// (docs/milestones/M34-dabloons.md, Numbers), then takes the pictures.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2], page = fileURLToPath(new URL("index.html", import.meta.url));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let failed = 0;
const is = (what, got, want) => {
  if (got !== want) failed++;
  console.log(got === want ? "ok  " : "FAIL", what, got, got === want ? "" : `(want ${want})`);
};
for (const reducedMotion of ["no-preference", "reduce"]) {
  const tab = await browser.newPage({ viewport: { width: 1280, height: 860 }, reducedMotion });
  tab.on("pageerror", (e) => is("page error", e.message, ""));
  await tab.goto(`file://${page}`);
  const text = (sel) => tab.locator(sel).innerText();
  // Presses, reads the pop-up, taps it away and waits for the coins to land.
  const earn = async (press, sum, total) => {
    await press();
    await tab.locator("#pop").waitFor(); // the one before may still be landing
    is(`pop-up (${reducedMotion})`, await text("#pop .sum"), `+${sum}`);
    await tab.locator("#pop").click();
    await tab.waitForFunction((t) => document.getElementById("total").textContent === String(t), total, { timeout: 5000 });
    await tab.waitForFunction(() => document.getElementById("pop").hidden);
    is("total", await text("#total"), String(total));
  };
  const play = (n) => () => tab.locator("[data-play]").nth(n).click();
  const tomorrow = () => tab.click("#next");
  await earn(play(0), 25, 70);
  await play(1)();
  is("a second game pays nothing", await tab.locator("#pop").isHidden(), true);
  await earn(play(2), 10, 80);
  let total = 80;
  for (const sum of [30, 35, 40, 40]) { await tomorrow(); await earn(play(1), sum, (total += sum)); }
  await tomorrow(); await tomorrow();
  await earn(play(0), 10, (total += 10));
  await earn(() => tab.click("#monday"), 140, total + 140);
  // On its own, untapped, the pop-up leaves and the total moves.
  await tomorrow(); await play(0)();
  await tab.waitForFunction((t) => document.getElementById("total").textContent === String(t), total + 155, { timeout: 6000 });
  is("leaves by itself", await text("#total"), String(total + 155));
  await tab.close();
}
for (const [name, width, height, theme, wide] of [["phone", 390, 1250, "paper"], ["phone-night", 390, 1250, "night"], ["pane", 720, 1250, "moonlit"], ["computer", 1280, 1000, "paper"], ["computer-wide", 1280, 1150, "ink", true]]) {
  const tab = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await tab.goto(`file://${page}`);
  await tab.click(`[data-to=${theme}]`);
  if (wide) await tab.click("#computer");
  is(`no sideways scroll at ${width}`, await tab.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  if (theme === "night" || wide) await tab.click("#monday"); else await tab.locator("[data-play]").first().click();
  await tab.waitForTimeout(900);
  await tab.screenshot({ path: `${out}/${name}.png` });
  if (name === "phone") { await tab.locator("#pop").click(); await tab.waitForTimeout(420); await tab.locator("#app").screenshot({ path: `${out}/coins-flying.png` }); }
  await tab.close();
}
await browser.close();
process.exit(failed ? 1 : 0);
