// The shell (docs/milestones/M14-14a-1-shell.md): the tabs as a bottom tab bar on phones and a sidebar from 768px,
// each with its sections; no sideways scroll at 320px; a question in play survives a visit to another tab; Paper or
// Night following the device; fonts served by Plor, not Google; and the focus ring on the tabs.
import { expect, test, type Browser, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, openFind, play, signInAndPick } from "./players";
import { answerBox } from "./game";
import { fixedWidth } from "./fixed-width";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";
import { GAME, LETTER_VALUES, SUBSTRINGS } from "../src/platform/game";
import { localStack } from "../scripts/slot.ts";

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

// Each tab's path and the sections it holds (criterion 4): today's sections, moved as they are; the friends list under
// Friends' boards, and Me's stats alone, the account being in the settings sheet (docs/milestones/M14-14a-3b-settings.md).
const TABS = [
  { name: "Today", path: "/", sections: [GAME.name, "Leaderboard", "Feed"] },
  { name: "Live", path: "/live", sections: ["Biggest Fan", "Planted", "Join a room"] },
  { name: "Missions", path: "/missions", sections: ["Missions"], wide: true },
  // In the sidebar only: a phone's bar holds five, and the coin by the logo opens the shop there (M34 34g, answer 19).
  { name: "Shop", path: "/shop", sections: ["Shop"], wide: true },
  { name: "Friends", path: "/friends", sections: ["Friends today", "Friends leaderboard", "Find a player", "Your friends"] },
  { name: "Groups", path: "/groups", sections: ["Groups"] },
  { name: "Me", path: "/me", sections: ["Collection", "All games", "Calendar", GAME.name, SUBSTRINGS.name, LETTER_VALUES.name] },
];

// The tabs a phone's bar has: Missions and Shop are only in the sidebar (docs/milestones/M34-34f-missions.md; M34-dabloons.md, 34g).
const PHONE_TABS = TABS.filter((t) => !t.wide);

// A signed-in player in a fresh browser of the given size, with every request recorded.
async function player(browser: Browser, name: string, viewport: { width: number; height: number }) {
  const page = await (await browser.newContext({ viewport })).newPage();
  const requests: string[] = [];
  page.on("request", (r) => void requests.push(r.url()));
  await page.goto("/");
  await signInAndPick(page, name);
  return { page, requests, nav: page.getByRole("navigation", { name: "Main" }) };
}

// The visible page's top-level sections (those not inside another section, wherever the layout puts them): Next.js
// keeps a page already visited in the document, hidden, so the tab navigated from is still there (cacheComponents,
// next.config.ts).
// The sections a tab holds at a width: Today's leaderboard card is off phones (M16 16f-5, the human's answer 19).
const sectionsAt = (tab: (typeof TABS)[number], width: number) => (tab.name === "Today" && width < 768 ? tab.sections.filter((s) => s !== "Leaderboard") : tab.sections);

const sections = (page: Page) =>
  page
    .locator("main section")
    .evaluateAll((all) => all.filter((s) => s.checkVisibility() && !s.parentElement?.closest("section")).map((s) => s.getAttribute("aria-label")));

test("a phone gets a bottom tab bar, and each tab holds its sections", async ({ browser }) => {
  const { page, requests, nav } = await player(browser, "sa", { width: 360, height: 800 });
  await expect(nav.getByRole("link")).toHaveText(PHONE_TABS.map((t) => t.name));
  // Along the bottom edge and the full width a fixed bar gets (fixed-width.ts): a tab bar, not a sidebar.
  const box = (await nav.boundingBox())!;
  expect([box.x, box.width, box.y + box.height]).toEqual([0, await fixedWidth(page), 800]);
  for (const tab of PHONE_TABS) {
    await nav.getByRole("link", { name: tab.name }).click();
    await expect(page).toHaveURL(tab.path);
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
    await expect(nav.getByRole("link", { name: tab.name })).toHaveAttribute("aria-current", "page");
    await expect.poll(() => sections(page)).toEqual(sectionsAt(tab, 360));
  }
  // The account page moved to the Me tab (criterion 4).
  expect((await page.goto("/account"))!.status()).toBe(404);
  // Fonts come from Plor's own server (criterion 8).
  expect(requests.filter((url) => /fonts\.(googleapis|gstatic)\.com/.test(url))).toEqual([]);
  // And they're Plor's own (docs/milestones/M14-14b-5-local-fonts.md, criterion 4): one font for all text (M14 14b-6d,
  // criterion 5), so the heading and the body share one family, whose faces are the Baloo 2 file at 400, 700 and 800,
  // each of which loads, and the heading is drawn at 800. Read from the page's @font-face rules and faces, since
  // next/font names the family itself. On Plor's own page: the /account visit above left Next.js's 404 page, which
  // styles its own h1.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Plor" })).toBeAttached();
  const fonts = await page.evaluate(async () => {
    const first = (el: Element) => getComputedStyle(el).fontFamily.split(",")[0].trim();
    const unquote = (family: string) => family.replace(/^['"]|['"]$/g, "");
    const rules = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).filter((r) => r instanceof CSSFontFaceRule);
    const files = (family: string) =>
      rules
        .filter((r) => unquote(r.style.getPropertyValue("font-family")) === unquote(family))
        .map((r) => `${r.style.getPropertyValue("font-weight")} ${/\/media\/(\w+?)[.-]/.exec(r.style.getPropertyValue("src"))?.[1]}`)
        .sort();
    const loads = async (weight: string) =>
      (await document.fonts.load(`${weight} 16px ${first(document.body)}`)).map((f) => `${f.weight} ${f.status}`);
    const h1 = document.querySelector("h1")!;
    return {
      sameFamily: first(h1) === first(document.body),
      headingWeight: getComputedStyle(h1).fontWeight,
      files: files(first(document.body)),
      loaded: [await loads("500"), await loads("700"), await loads("800")],
    };
  });
  expect(fonts).toEqual({
    sameFamily: true,
    headingWeight: "800",
    // One file for every weight the site uses, 500 to 800 (M48: no thin text).
    files: ["500 800 Baloo2_latin"],
    loaded: [["500 800 loaded"], ["500 800 loaded"], ["500 800 loaded"]],
  });
});

// A control scrolled to, by the keyboard's focus or a script, stops above the tab bar, not under it (WCAG 2.2 2.4.11;
// docs/milestones/M14-14c-2-neutral-words.md, answer 15): a tap there reached the Groups tab (PR #154's CI).
test("on a phone, a control scrolled into view stops above the tab bar", async ({ browser }) => {
  // A small phone (iPhone SE, 320 by 568: the 320px reflow floor), where Find starts below the screen (Reset link was the control until 17c took it away).
  const { page, nav } = await player(browser, "tx", { width: 320, height: 568 });
  await nav.getByRole("link", { name: "Friends" }).click();
  await openFind(page);
  const find = page.getByRole("region", { name: "Find a player" }).getByRole("button", { name: "Find", exact: true });
  await expect(find).toBeVisible();
  const bar = (await nav.boundingBox())!.y;
  const bottom = async () => {
    const box = (await find.boundingBox())!;
    return box.y + box.height;
  };
  // Resting on the screen's bottom edge, under the bar, as the CI run's tap found it: in the viewport, so a scroll "if
  // needed" saw no need. Set up, scrolled and measured again until one go holds: the page can still be growing as its
  // parts load (a go that didn't start under the bar counts as a miss). Without the fix every go ends under it.
  const height = page.viewportSize()!.height;
  for (const scroll of [() => find.focus(), () => find.scrollIntoViewIfNeeded()]) {
    await expect
      .poll(async () => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.evaluate((by) => window.scrollBy(0, by), (await bottom()) - height);
        const before = await bottom();
        await find.blur();
        await scroll();
        return before > bar && before <= height + 1 ? await bottom() : Infinity;
      })
      .toBeLessThanOrEqual(bar);
  }
});

test("from 768px the tabs are a sidebar, with Admin for admins only", async ({ browser }) => {
  for (const viewport of [
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    const { nav } = await player(browser, `sb${viewport.width}`, viewport);
    // The tabs' list: the sidebar also holds the streak's pill (docs/milestones/M14-14b-2a-streak-ranks.md).
    await expect(nav.getByRole("list").getByRole("link")).toHaveText(TABS.map((t) => t.name));
    // Down the left edge, the full height.
    const box = (await nav.boundingBox())!;
    expect([box.x, box.y, box.height]).toEqual([0, 0, viewport.height]);
    expect(box.width).toBeLessThan(viewport.width / 2);
    await nav.getByRole("link", { name: "Groups" }).click();
    await expect(nav.getByRole("link", { name: "Groups" })).toHaveAttribute("aria-current", "page");
  }

  const { page, nav } = await player(browser, "sc", { width: 1440, height: 900 });
  await expect(nav.getByRole("link", { name: "Admin" })).toHaveCount(0);
  await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-sc@example.test`]);
  await page.reload();
  await expect(nav.getByRole("link", { name: "Admin" })).toBeVisible();
  // A phone has no sidebar: Admin is on the Me tab instead, and only there (it replaces M15 15c).
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(nav.getByRole("link", { name: "Admin" })).toBeHidden();
  await nav.getByRole("link", { name: "Me" }).click();
  await expect(page.getByRole("main").getByRole("link", { name: "Admin" })).toBeVisible();
  // Once the tab's transition is over: during it the tab bar isn't hit-tested, so a click Playwright aims at the link
  // could land where the tab bar covers it, and that's a tap on the tab (docs/milestones/
  // M14-14b-19-controls-layout-and-state.md, answer 5).
  await page.waitForFunction(() => !document.documentElement.matches(":active-view-transition"));
  await page.getByRole("main").getByRole("link", { name: "Admin" }).click();
  // /admin opens on Puzzles (docs/milestones/M14-14b-2b-2-admin-build.md, criterion 1), so the link ends there; the
  // bare /admin was only seen when the check ran before the redirect, which the persistent frame's prefetch made rare
  // (PR #113's pull-request e2e run, 2026-10-27).
  await expect(page).toHaveURL("/admin/puzzles");
  // Back on a desktop, the Me tab leaves it to the sidebar.
  await page.goto("/me");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole("main").getByText("Admin", { exact: true })).toBeHidden();

  // A player who isn't an admin sees no Admin on the Me tab either.
  const other = await player(browser, "sg", { width: 360, height: 800 });
  await other.nav.getByRole("link", { name: "Me" }).click();
  await expect(other.page.getByRole("region", { name: "All games" })).toBeVisible();
  await expect(other.page.getByRole("link", { name: "Admin" })).toHaveCount(0);
});

test("no tab scrolls sideways at 320px", async ({ browser }) => {
  const { page } = await player(browser, "sd", { width: 320, height: 640 });
  for (const tab of TABS) {
    await page.goto(tab.path);
    await expect.poll(() => sections(page)).toEqual(sectionsAt(tab, 320));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

// Leaving lets the timer run (M14 L18): back on the game screen, the question is still in play. On the game screen the
// Today tab is current, as the page it opens from (14a-2b). Since 14c-6 the tabs hide while a run is in play, the
// game full screen (docs/milestones/M14-14c-8-plain-game-1.md), so the way to another tab is the browser's Back to Today.
test("a question in play is still there after a visit to another tab", async ({ browser }) => {
  const { page, nav } = await player(browser, "se", { width: 360, height: 800 });
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  // The tabs are hidden while the run is in play; that Today is the current tab on the game screen is checked
  // before Start by offbeat.e2e.ts ("Play opens the game screen").
  await expect(nav).toBeHidden();
  await page.goBack();
  await nav.getByRole("link", { name: "Friends" }).click();
  await expect(page.getByRole("region", { name: "Friends today" })).toBeVisible();
  await page.getByRole("region", { name: "Question in play" }).getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL("/play");
  await expect(answerBox(page)).toBeVisible();
});

// Away from the game screen, the question's clock sits just above the tab bar, with Back; at zero it says time's up
// and links to the result (M14 L18; docs/milestones/M14-14a-2a-today.md, criterion 6; 14a-2b moved the game to
// /play). The clock is faked so zero comes at once.
test("away from the game screen, a question in play shows its clock above the tab bar, and time's up at zero", async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage();
  await page.clock.install();
  await page.goto("/");
  await signInAndPick(page, "sh");
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  // Not on the game screen itself, which shows the question's own countdown.
  const clock = page.getByRole("region", { name: "Question in play" });
  await expect(clock).toHaveCount(0);
  const nav = page.getByRole("navigation", { name: "Main" });
  // Mid-question the game is full screen with no tabs: Back to Today, whose tabs lead on.
  await page.goBack();
  await nav.getByRole("link", { name: "Friends" }).click();

  await expect(clock.getByRole("timer")).toHaveText(/^Question 1 · \d+s left$/);
  await expect(clock.getByRole("link", { name: "Back" })).toHaveAttribute("href", "/play");
  const [bar, tabs] = [(await clock.boundingBox())!, (await nav.boundingBox())!];
  expect(bar.y + bar.height).toBeCloseTo(tabs.y, 0);

  // From 768px, at the top of the content, beside the sidebar.
  await page.setViewportSize({ width: 1440, height: 900 });
  const [wide, side] = [(await clock.boundingBox())!, (await nav.boundingBox())!];
  expect([wide.y, wide.x]).toEqual([0, side.x + side.width]);
  await page.setViewportSize({ width: 360, height: 800 });

  // Past the clock's 3 minutes: announced once, as a status. The browser's clock is faked, the database's isn't, so
  // the run moves back too; otherwise the bar reads the run again, the server gives it seconds, and the countdown comes
  // back over the Result link (PR #155's CI: "15s left" after the clock's then 20 s).
  await DB.query(
    "update private.run set started_at = started_at - interval '181 seconds' where user_id = (select id from auth.users where email = $1)",
    [`${RUN}-sh@example.test`],
  );
  await page.clock.fastForward("03:01");
  await expect(clock.getByRole("status")).toHaveText("Time's up on question 1");
  await expect(clock.getByRole("link", { name: "Result" })).toHaveAttribute("href", "/play#result");
});

test("the colours follow the device: Paper when light, Night when dark", async ({ browser }) => {
  for (const [colorScheme, background] of [
    ["light", "rgb(240, 240, 236)"],
    ["dark", "rgb(18, 18, 18)"],
  ] as const) {
    const page = await (await browser.newContext({ colorScheme })).newPage();
    await page.goto("/");
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(background);
  }
});

// Reached by keyboard, every link in the tab bar and the sidebar shows the focus ring: a 3px solid outline in the
// accent, offset 3px (criterion 9; WCAG 2.2 2.4.7). The players are admins, so the sidebar's Admin is checked too, and
// so is its Settings button (docs/milestones/M14-14a-3b-settings.md), and the streak's pill at its top (14b-2a).
test("every tab shows the focus ring from the keyboard", async ({ browser }) => {
  for (const viewport of [
    { width: 360, height: 800 },
    { width: 1440, height: 900 },
  ]) {
    const name = `sf${viewport.width}`;
    const { page } = await player(browser, name, viewport);
    await DB.query("insert into private.admin (user_id) select id from auth.users where email = $1", [`${RUN}-${name}@example.test`]);
    await page.reload();
    await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
    // From 768px the sidebar opens with the streak's pill (docs/milestones/M14-14b-2a-streak-ranks.md), a new player's Seed.
    const wide = viewport.width >= 768;
    // Beside it the dabloons' (docs/milestones/M34-dabloons.md, 34d), which takes no focus until the total has been read.
    if (wide) await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "0 dabloons" })).toBeVisible();
    const expected = (wide ? ["0 day streak, Seed", "0 dabloons"] : []).concat((wide ? TABS : PHONE_TABS).map((t) => t.name), wide ? ["Admin", "Settings"] : []);
    const accent = await page.evaluate(() => {
      const probe = document.createElement("span");
      probe.style.color = "var(--accent)";
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
    const focusedInNav = () =>
      page.evaluate(() => {
        const el = document.activeElement;
        if (!el?.closest("nav[aria-label='Main']")) return null;
        const style = getComputedStyle(el);
        return { text: el.textContent, ring: [style.outlineWidth, style.outlineStyle, style.outlineColor, style.outlineOffset] };
      });
    // Tab through the page until focus has passed every link in the navigation. The navigation comes after the page's
    // own content; the cap only stops a broken page from looping, well above the links a tab page has.
    const seen: { text: string | null; ring: string[] }[] = [];
    for (let i = 0; i < 80 && seen.length < expected.length; i++) {
      await page.keyboard.press("Tab");
      const focused = await focusedInNav();
      if (focused) seen.push(focused);
    }
    expect(seen.map((f) => f.text)).toEqual(expected);
    for (const f of seen) expect(f.ring).toEqual(["3px", "solid", accent, "3px"]);
    // On phones the gear is in the top bar, not the navigation: tabbed to, it shows the ring too (14b-2c-4, item 30).
    if (!wide) {
      const gearRing = () =>
        page.evaluate(() => {
          const el = document.activeElement;
          if (!el?.matches("header button[aria-label='Settings']")) return null;
          const style = getComputedStyle(el);
          return [style.outlineWidth, style.outlineStyle, style.outlineColor, style.outlineOffset];
        });
      let ring: string[] | null = null;
      for (let i = 0; i < 80 && !ring; i++) {
        await page.keyboard.press("Tab");
        ring = await gearRing();
      }
      expect(ring).toEqual(["3px", "solid", accent, "3px"]);
    }
  }
});

// The wider shell (docs/milestones/M14-14b-2b-1-shell.md, criteria 1 to 4): the 280px sidebar; from 1200px the right
// column, 360px, with the friends feed on pages without a column of their own; no footer signed in; and
// no control drawn as a text link (an underlined link) on any tab.
test("the sidebar is 280px, the right column holds the feed from 1200px, and no control is a text link", async ({ browser }) => {
  const { page, nav } = await player(browser, "sw", { width: 1440, height: 900 });
  expect((await nav.boundingBox())!.width).toBe(280);
  await nav.getByRole("link", { name: "Me" }).click();
  await expect(page).toHaveURL("/me");
  const feed = page.getByRole("complementary", { name: "Friends feed" });
  await expect(feed.getByRole("region", { name: "Feed" })).toBeVisible();
  // At the right edge of what a fixed bar gets, less the scrollbar's room the page keeps (M20 answer 43).
  const room = await fixedWidth(page);
  expect(await feed.boundingBox()).toEqual({ x: room - 360, y: 0, width: 360, height: 900 });
  expect(await feed.evaluate((el) => getComputedStyle(el).borderLeftWidth)).toBe("0px");
  // The page's own content stops at the column.
  const main = (await page.locator("main").filter({ visible: true }).boundingBox())!;
  expect(main.x + main.width).toBeLessThanOrEqual(room - 360);
  await expect(page.locator("footer").filter({ visible: true })).toHaveCount(0);

  for (const tab of TABS) {
    await nav.getByRole("link", { name: tab.name }).click();
    await expect(page).toHaveURL(tab.path);
    // Today's circle (the Leaderboard) is in the right column here, beside the page's own sections.
    await expect.poll(() => sections(page)).toEqual(tab.sections.filter((s) => s !== "Leaderboard"));
    const underlined = await page.evaluate(() =>
      [...document.querySelectorAll("a")]
        .filter((a) => a.checkVisibility() && getComputedStyle(a).textDecorationLine.includes("underline"))
        .map((a) => a.textContent),
    );
    expect(underlined, tab.name).toEqual([]);
  }

  // Below 1200px the other pages show no feed; Today keeps its circle in its own column.
  await page.setViewportSize({ width: 1100, height: 900 });
  await nav.getByRole("link", { name: "Me" }).click();
  await expect(page.getByRole("region", { name: "All games" })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Friends feed" })).toHaveCount(0);
});

// No control drawn as a text link beyond the tabs either (14b-2c-4, item 48): the settings sheet, the clock bar,
// /streak and a group's page (How to play is a panel of buttons now, 14c-6d). A link drawn as text stays only inside the
// About and privacy pages' prose.
test("the settings sheet, the clock bar, /streak and a group's page have no text-link controls", async ({ browser }) => {
  const { page, nav } = await player(browser, "su2", { width: 1440, height: 900 });
  const underlined = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("a")]
        .filter((a) => a.checkVisibility() && getComputedStyle(a).textDecorationLine.includes("underline"))
        .map((a) => a.textContent),
    );
  await nav.getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("dialog", { name: "Settings" })).toBeVisible();
  expect(await underlined(), "the settings sheet").toEqual([]);
  await page.keyboard.press("Escape");

  for (const path of ["/streak"]) {
    await page.goto(path);
    await expect(nav).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(await underlined(), path).toEqual([]);
  }

  await page.goto("/groups");
  const groups = page.getByRole("region", { name: "Groups" });
  await groups.getByLabel("New group's name").fill("Links");
  await groups.getByRole("button", { name: "Create group" }).click();
  await expect(page).toHaveURL(/\/groups\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("heading", { name: "Links" })).toBeVisible();
  expect(await underlined(), "a group's page").toEqual([]);

  await page.goto("/");
  await play(page);
  await expect(answerBox(page)).toBeVisible();
  // Mid-question the game is full screen with no tabs: Back to Today, whose tabs lead on.
  await page.goBack();
  await nav.getByRole("link", { name: "Friends" }).click();
  await expect(page.getByRole("region", { name: "Question in play" })).toBeVisible();
  expect(await underlined(), "the clock bar").toEqual([]);
});
