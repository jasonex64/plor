// Speed Dial's look, the radio (docs/milestones/M44-bigger-game-screens.md, 44c and 44d; docs/research/mocks/44a/
// big-screens.html, Speed Dial's setup C), marked data-look="radio" on every screen of the game, in a light and a dark
// version by the theme's color-scheme. Out of a run it is a slab of the wood round the game's cream card; in play it
// fills the window. In play the question and the score are in the look's own font and the controls are not; a signal
// lamp lights as the run's points pass 100, 175 and 250, and never goes out; each accepted answer of the question in
// play is listed as a station on its tier's band, by its name, and the bands clear at the next question; no decoration
// covers what the player reads or presses; every text is at 4.5 to 1 in both versions; nothing moves for a player who
// asks for less motion. The result shows the lamps the run lit and a scale with a mark for each of the run's answers
// in the order given. The font comes from the app's own host. The day is the fixture's
// (src/test/answer-fixture.ts, as clock.e2e.ts): dog and bear are common, cat, fish and horse uncommon, horde rare;
// apple and banana common, kiwi and mango uncommon, cherry rare; red common.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { Pool } from "pg";
import { GAME } from "../src/platform/game";
import { answerBox, say } from "./game";
import { expectUncovered, lowContrast } from "./looks";
import { RUN, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle } from "./puzzle";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
let day: { created: string };

test.beforeAll(async () => {
  day = await todayPuzzle(DB);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.query("delete from private.guest_run where puzzle_date = $1::date", [day.created]);
  await removePuzzle(DB, day);
  await DB.end();
});

const look = (page: Page) => page.locator("[data-look]").filter({ visible: true });
const wears = (page: Page) => look(page).getAttribute("data-look");
const step = (page: Page) => look(page).getAttribute("data-step");
// The marks on the result's scale, one an answer, as their tiers, in the order they lie in the page.
const marks = (page: Page) => look(page).locator('[data-radio="mark"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-tier")));
// The set's stations, as their tiers, in the order they lie in the page: band by band, each band's in the order given.
const stations = (page: Page) => look(page).locator('[data-radio="station"]').evaluateAll((els) => els.map((el) => el.getAttribute("data-tier")));
// The dial's turn in degrees, the needle's place along the scale from 0 to 1, and the line on the screen as drawn.
const turn = (page: Page) => look(page).locator('[data-radio="dial"]').evaluate((el) => parseFloat((el as HTMLElement).style.rotate));
const needle = (page: Page) => look(page).locator('[data-radio="needle"]').evaluate((el) => Number((el as HTMLElement).style.getPropertyValue("--at")));
const line = (page: Page) => look(page).locator('[data-radio="line"]').evaluate((el) => (el as HTMLCanvasElement).toDataURL());
// How many of the line's pixels are the rare band's colour for the question in play (src/app/radio.module.css,
// .channel's --r), give or take its glow.
const rareInLine = (page: Page) =>
  look(page)
    .locator('[data-radio="line"]')
    .evaluate((el) => {
      const canvas = el as HTMLCanvasElement;
      const hex = getComputedStyle(canvas).getPropertyValue("--r").trim();
      // The colour's red, green and blue, from its six hex digits.
      const want = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
      let found = 0;
      // Within 40 of 255 on each of the three is that colour and no other the set draws on its screen.
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200 && want.every((part, c) => Math.abs(data[i + c] - part) < 40)) found += 1;
      return found;
    });
// The fills of the three bands, top to bottom.
const bandFills = (page: Page) => look(page).locator('[data-radio="set"] li[data-tier]:not([data-radio])').evaluateAll((bands) => bands.map((el) => getComputedStyle(el).backgroundColor));
// The set's presets, one a question: its state and what it says (44e).
const presets = (page: Page) =>
  look(page)
    .locator('[data-radio="presets"] > li')
    .evaluateAll((items) => items.map((el) => `${el.getAttribute("data-state")}: ${(el as HTMLElement).innerText.replace(/\s+/g, " ").trim()}`));
// The set, and whether its dial and its needle have an animation of their own: the change of station.
const radioSet = (page: Page) => look(page).locator('[data-radio="set"]');
const retuning = (page: Page) =>
  radioSet(page).evaluate((el) => ['[data-radio="dial"]', '[data-radio="needle"]'].map((part) => getComputedStyle(el.querySelector(part)!).animationName !== "none"));
// What each band's head says, and how many stars each of the things found has.
const heads = (page: Page) => look(page).locator('[data-radio="set"] li[data-tier]:not([data-radio]) > p').evaluateAll((ps) => ps.map((el) => (el as HTMLElement).innerText.replace(/\s+/g, " ").trim()));
const stars = (page: Page, of: string) => look(page).locator(of).evaluateAll((els) => els.map((el) => el.querySelectorAll("p > i svg, :scope > i svg").length));
// The clock's hand in degrees, from -135 at zero to 135 at 180 seconds and more, and how much of its line is lit.
const clockHand = (page: Page) => look(page).locator('[data-clock="hand"]').evaluate((el) => parseFloat((el as SVGElement).style.rotate));
const clockLine = (page: Page) => look(page).locator('[data-clock="line"]').evaluate((el) => 1 - Number((el as SVGElement).style.strokeDashoffset));
// The signal lamps that are lit.
const lamps = (page: Page) => look(page).locator('[data-radio="lamps"] [data-on="true"]').count();
const outcome = (page: Page) => page.getByRole("status", { name: "Last answer" });
// The first fill behind a thing: its own background colour or the nearest one around it.
const fillBehind = (thing: Locator) =>
  thing.evaluate((el) => {
    for (let at: Element | null = el; at; at = at.parentElement) {
      const colour = getComputedStyle(at).backgroundColor;
      if (colour !== "rgba(0, 0, 0, 0)") return colour;
    }
    return "none";
  });
const lightness = (rgb: string) => Math.max(...rgb.match(/\d+/g)!.slice(0, 3).map(Number));
// The texts under 4.5 to 1 in each version of the look, the device's light and dark standing for the themes' (a new
// player follows the device: Paper and Night), as fragments-look.e2e.ts reads them.
async function lowInBoth(page: Page) {
  const low: Record<string, unknown> = {};
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    // A button's colours ease to the new version's (globals.css, the hover rule's transition); read once they have (the clock's hand never rests).
    await look(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((moving) => (moving instanceof CSSTransition && !(moving.effect as KeyframeEffect).target!.closest("[data-clock]") ? moving.finished : null))));
    low[scheme] = await lowContrast(look(page));
  }
  await page.emulateMedia({ colorScheme: "light" });
  return low;
}
const NONE_LOW = { light: [], dark: [] };
// The animations the look has running or holding their last frame.
const moving = (page: Page) => look(page).evaluate((el) => el.getAnimations({ subtree: true }).length);
// Those but the clock's dial, whose line and hand run down the whole time (src/app/clock-dial.module.css).
const movingButClock = (page: Page) => look(page).evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => !(a.effect as KeyframeEffect).target!.closest("[data-clock]")).length);
// What a run in play must keep clear of every decoration: the question, the score, the clock, the input, the last
// answer, the count and the main button, and the frame's own two buttons.
const kept = (page: Page, prompt: string, points: number, count: string, button: string) => [
  page.getByRole("heading", { name: prompt, exact: true }),
  page.getByText(`${points} points`, { exact: true }),
  page.getByRole("timer"),
  answerBox(page),
  outcome(page),
  page.getByText(count, { exact: true }),
  page.getByRole("button", { name: button, exact: true }),
  page.getByRole("button", { name: "How to play" }),
  page.getByRole("button", { name: "Back to Today" }),
];

test("Speed Dial's start card, play screen and result wear the radio, light and dark, a lamp lit at 100, 175 and 250 points, a station for each answer, a mark for each on the result and nothing covered", { tag: "@visual" }, async ({ page, browser }) => {
  test.slow();
  await page.emulateMedia({ colorScheme: "light" });
  const fonts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.add(request.url());
  });
  // Signed in through a page of its own, and the session carried over: the signed-out front page draws the live games'
  // rows in Gochi Hand (M27 27c; src/app/live-games.tsx), the same file as this look's font, and the count below is of
  // what Today and Offbeat's screens ask for.
  const door = await browser.newContext();
  const entry = await door.newPage();
  await entry.goto("/");
  await signInAndPick(entry, "og");
  await expect(entry.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  await page.context().addCookies(await door.cookies());
  await door.close();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  // Today has asked for no font of the look's: the band of the card there wears the look in the app's own font (20o-3).
  await page.evaluate(() => document.fonts.ready);
  const before = fonts.size;

  // The start card: the look at step 0, its wood darker in a dark theme.
  await page.goto(GAME.path);
  const start = page.getByRole("button", { name: "Start", exact: true });
  await expect(start).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(await wears(page)).toBe("radio");
  expect(await step(page)).toBe("0");
  // The three bands as the set's preset keys, for the eye: each with its stars, its name and its tier.
  await expect(look(page).locator('[data-radio="sample"] p')).toHaveText(["OverplayedCommon", "UnderratedUncommon", "Unheard OfRare"]);
  expect(await stars(page, '[data-radio="sample"] p')).toEqual([1, 2, 3]);
  const rules = page.getByText("Every answer adds time.");
  await expectUncovered(look(page), [start, page.getByRole("button", { name: "How to play" }), rules, page.getByText("3 questions, one clock."), page.getByRole("heading", { name: GAME.name, exact: true })], "data-radio");
  // The rules are on the set's own wood (44f), the darker of the two in a dark theme.
  const light = await fillBehind(rules);
  await page.emulateMedia({ colorScheme: "dark" });
  expect(lightness(await fillBehind(rules))).toBeLessThan(lightness(light));
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  // As it opens the needle and the dial tune in; with Reduce motion on, nothing moves (WCAG 2.2 2.3.3).
  await page.reload();
  await expect(start).toBeVisible();
  expect(await moving(page)).toBeGreaterThan(0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await moving(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // The play screen, the radio. The run's clock is given ten minutes more in the database, so the checks below never race it;
  // the page reads the run again.
  await start.click();
  const question = page.getByRole("heading", { name: "Name an animal", exact: true });
  await expect(question).toBeVisible();
  await DB.query("update private.run set started_at = started_at + interval '10 minutes' where user_id = (select id from auth.users where email = $1)", [`${RUN}-og@example.test`]);
  await page.reload();
  await expect(question).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("heading", { name: "Name an animal", exact: true })).toBeVisible();
  expect(await wears(page)).toBe("radio");
  expect(await step(page)).toBe("0");
  expect(await lamps(page)).toBe(0);
  expect(await stations(page)).toEqual([]);
  // The card and the set fill the frame's column (docs/milestones/M44-bigger-game-screens.md, 44c, criterion 1): side by
  // side with no scroll on a window with 760px for them, the card first and the set under it on a phone.
  const card = (await question.locator("xpath=../..").boundingBox())!;
  const set = (await look(page).locator('[data-radio="set"]').boundingBox())!;
  const { width, height } = page.viewportSize()!;
  if (width >= 760) {
    expect(set.x).toBeGreaterThanOrEqual(card.x + card.width);
    // 960px less the column's 16px each side and the 20px between the two.
    expect(card.width + set.width).toBe(960 - 2 * 16 - 20);
    expect(set.y + set.height).toBeLessThanOrEqual(height);
  } else {
    expect(set.y).toBeGreaterThanOrEqual(card.y + card.height);
    expect(set.width).toBe(card.width);
  }
  // The clock is a dial beside the question, the seconds in its middle (44g; the human, 2026-12-27: "maybe it can be
  // displayed as a dial"); with more on it than its face is marked for, the hand waits at the end.
  const dial = (await look(page).locator('[data-clock="dial"]').boundingBox())!;
  const asks = (await question.boundingBox())!;
  const count = (await page.getByRole("timer").boundingBox())!;
  expect(dial.width).toBeCloseTo(dial.height, 0);
  expect(dial.x).toBeGreaterThanOrEqual(asks.x + asks.width);
  expect(Math.abs(asks.y + asks.height / 2 - (dial.y + dial.height / 2))).toBeLessThan(1);
  expect(Math.abs(count.x + count.width / 2 - (dial.x + dial.width / 2))).toBeLessThan(1);
  expect(Math.abs(count.y + count.height / 2 - (dial.y + dial.height / 2))).toBeLessThan(1);
  expect([await clockHand(page), await clockLine(page)]).toEqual([135, 1]);
  // The line on the screen moves by itself, and typing rocks the dial 15 degrees off where it stands (criterion 4).
  const drawn = await line(page);
  await expect.poll(() => line(page)).not.toBe(drawn);
  const rest = await turn(page);
  await answerBox(page).fill("d");
  expect(Math.abs((await turn(page)) - rest)).toBe(15);
  await answerBox(page).fill("");

  // The question and the score in the look's font, which the page has loaded; the controls in the app's own.
  await page.evaluate(() => document.fonts.ready);
  const family = (await look(page).evaluate((el) => getComputedStyle(el).getPropertyValue("--font-radio"))).split(",")[0].trim();
  expect(family).toMatch(/lilita/i);
  const bare = (name: string) => name.replace(/["']/g, "");
  const firstFont = (thing: Locator) => thing.evaluate((el) => getComputedStyle(el).fontFamily.split(",")[0]);
  expect(bare(await firstFont(question))).toBe(bare(family));
  expect(bare(await firstFont(page.getByText("0 points", { exact: true })))).toBe(bare(family));
  expect(await page.evaluate((name) => [...document.fonts].some((face) => face.status === "loaded" && face.family.replace(/["']/g, "") === name), bare(family))).toBe(true);
  const next = page.getByRole("button", { name: "Next question", exact: true });
  for (const control of [next, answerBox(page), page.getByRole("button", { name: "How to play" }), page.getByRole("button", { name: "Back to Today" })]) {
    expect(await control.evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/lilita/i);
  }
  // The last answer's line is empty but still there for a screen reader: a live region hidden until its words arrive is
  // not read out by some of them (docs/milestones/M14-14b-21-screen-readers.md).
  expect(await outcome(page).evaluate((el) => [el.textContent, el.checkVisibility({ visibilityProperty: true })])).toEqual(["", true]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Step 0. An accepted answer lights one station on its tier's band, coming in with the look's own motion.
  await say(page, "dog");
  await expect(outcome(page)).toHaveText("dogCommon+1.5 s+10 points");
  expect(await stations(page)).toEqual(["common"]);
  expect(await movingButClock(page)).toBeGreaterThan(0);
  // The needle is at the station, on the first band's two fifths of the scale (88 to 96 of 88 to 108), and the dial has
  // turned to it and stands still: 270 degrees for the whole scale, from 135 left of upright.
  const at = await needle(page);
  expect(at).toBeGreaterThanOrEqual(0);
  expect(at).toBeLessThan(0.4);
  expect(await turn(page)).toBeCloseTo(at * 270 - 135);
  expect(await step(page)).toBe("0");
  await expectUncovered(look(page), kept(page, "Name an animal", 10, "1 answer", "Next question"), "data-radio");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  // Text that names nothing and an answer already said leave none, and are read on the page.
  await say(page, "zzz qqq");
  await expect(outcome(page)).toHaveText("Not on the list");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await say(page, "dogs");
  await expect(outcome(page)).toHaveText("Already said");
  expect(await stations(page)).toEqual(["common"]);

  // 95 points: still step 0.
  const steps: (string | null)[] = [];
  for (const [text, points] of [["cat", 35], ["fish", 60], ["horse", 85], ["bear", 95]] as const) {
    await say(page, text);
    await expect(page.getByText(`${points} points`, { exact: true })).toBeVisible();
    steps.push(await step(page));
  }
  expect(steps).toEqual(["0", "0", "0", "0"]);
  expect(await stations(page)).toEqual(["common", "common", "uncommon", "uncommon", "uncommon"]);
  expect(await lamps(page)).toBe(0);

  // Step 1 at 100 points: a rare answer takes the run to 145, and the first lamp lights.
  await say(page, "horde");
  await expect(page.getByText("145 points", { exact: true })).toBeVisible();
  await expect(outcome(page)).toContainText("Rare");
  expect(await step(page)).toBe("1");
  expect(await movingButClock(page)).toBeGreaterThan(0);
  expect(await lamps(page)).toBe(1);
  expect(await stations(page)).toEqual(["common", "common", "uncommon", "uncommon", "uncommon", "rare"]);
  // The bands list the question's answers, each under its tier and in the alphabet's order within it, with its spot on
  // the scale beside it (docs/milestones/M44-bigger-game-screens.md, answer 8).
  const listed = (band: string) => look(page).getByRole("list", { name: band, exact: true }).getByRole("listitem");
  const named = (...names: string[]) => names.map((name) => new RegExp(`^${name}\\d+\\.\\d$`));
  await expect(listed("Overplayed, common answers")).toHaveText(named("bear", "dog"));
  await expect(listed("Underrated, uncommon answers")).toHaveText(named("cat", "fish", "horse"));
  await expect(listed("Unheard Of, rare answers")).toHaveText(named("horde"));
  await expectUncovered(look(page), kept(page, "Name an animal", 145, "6 answers", "Next question"), "data-radio");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // A band says in words what it holds, has a star more the rarer it is, and adds up what its answers paid (44g; the
  // human, 2026-12-27: "make it obvious that its to categorize it").
  expect(await heads(page)).toEqual(["Overplayed Common answers +20", "Underrated Uncommon answers +75", "Unheard Of Rare answers +50"]);
  expect(await stars(page, '[data-radio="set"] li[data-tier]:not([data-radio])')).toEqual([1, 2, 3]);

  // Next question: the bands clear, the question's own; the step stays, the run's own.
  const first = await bandFills(page);
  // The presets: the question in play builds as it is answered, the ones after it are unlit (the human, 2026-12-26:
  // "it keeps a score somewhere of what the previous questions got u score wise and number of hits").
  expect(await presets(page)).toEqual(["on: Question 1 145 pts 6 hits", "ahead: Question 2 not reached", "ahead: Question 3 not reached"]);
  // While the server is still answering, the question being left changes no station (the 44d review's finding).
  let answer = () => {};
  const held = new Promise<void>((done) => (answer = done));
  await page.route("**/api/run/next", async (route) => {
    await held;
    await route.continue();
  }, { times: 1 });
  await next.click();
  await expect(page.getByRole("heading", { name: "Name an animal", exact: true })).toBeVisible();
  await expect(radioSet(page)).not.toHaveAttribute("data-retune");
  answer();
  await expect(page.getByRole("heading", { name: "Name a fruit", exact: true })).toBeVisible();
  expect(await step(page)).toBe("1");
  expect(await stations(page)).toEqual([]);
  // The set changes station as the question opens: the dial is given its spin and the needle its run (the human,
  // 2026-12-26: "an animation like chanign the channel"), and the bands are in three new colours ("no like 3 new
  // colors"), none of them one of the first question's.
  await expect(radioSet(page)).toHaveAttribute("data-retune", "true");
  expect(await retuning(page)).toEqual([true, true]);
  const second = await bandFills(page);
  // The question left keeps its score on its preset, in its own colour, not the new question's.
  expect(await presets(page)).toEqual(["played: Question 1 145 pts 6 hits", "on: Question 2 0 pts 0 hits", "ahead: Question 3 not reached"]);
  const lit = (nth: number) => look(page).locator('[data-radio="presets"] > li').nth(nth).evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await lit(0)).toBe(first[0]);
  expect(await lit(1)).toBe(second[0]);
  expect(new Set([...first, ...second]).size).toBe(6);
  for (const [text, points] of [["apple", 155], ["banana", 165]] as const) {
    await say(page, text);
    await expect(page.getByText(`${points} points`, { exact: true })).toBeVisible();
    expect(await step(page)).toBe("1");
  }

  // Step 2 at 175 points.
  await say(page, "kiwi");
  await expect(page.getByText("190 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("2");
  await expectUncovered(look(page), kept(page, "Name a fruit", 190, "3 answers", "Next question"), "data-radio");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  // The step is read from the run's points and the stations from the run's answers, so a reload shows the same.
  await page.reload();
  await expect(page.getByRole("heading", { name: "Name a fruit", exact: true })).toBeVisible();
  expect(await step(page)).toBe("2");
  expect(await lamps(page)).toBe(2);
  expect(await stations(page)).toEqual(["common", "common", "uncommon"]);
  // A question opened by a reload changes no station, and is in the same colours.
  await expect(radioSet(page)).not.toHaveAttribute("data-retune");
  expect(await retuning(page)).toEqual([false, false]);
  expect(await bandFills(page)).toEqual(second);
  expect(await presets(page)).toEqual(["played: Question 1 145 pts 6 hits", "on: Question 2 45 pts 3 hits", "ahead: Question 3 not reached"]);
  await say(page, "mango");
  await expect(page.getByText("215 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("2");

  // Step 3 at 250 points, with Reduce motion on: the lamp is lit at once and nothing of the look moves (WCAG 2.2
  // 2.3.3).
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await say(page, "cherry");
  await expect(page.getByText("265 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("3");
  expect(await lamps(page)).toBe(3);
  expect(await moving(page)).toBe(0);
  // The line is drawn once, in the rare band's red, and stays as drawn.
  expect(await rareInLine(page)).toBeGreaterThan(0);
  const still = await line(page);
  await page.waitForTimeout(300);
  expect(await line(page)).toBe(still);
  await expectUncovered(look(page), kept(page, "Name a fruit", 265, "5 answers", "Next question"), "data-radio");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await say(page, "zzz qqq");
  await expect(outcome(page)).toHaveText("Not on the list");
  expect(await moving(page)).toBe(0);

  // The last question keeps the step: it never goes down in a run. Opened with Reduce motion still on, the set
  // changes station with nothing moving, the line calm and still.
  await next.click();
  await expect(page.getByRole("heading", { name: "Name a color", exact: true })).toBeVisible();
  await expect(radioSet(page)).toHaveAttribute("data-retune", "true");
  expect(await retuning(page)).toEqual([false, false]);
  expect(new Set([...first, ...second, ...(await bandFills(page))]).size).toBe(9);
  expect(await moving(page)).toBe(0);
  const calm = await line(page);
  await page.waitForTimeout(300);
  expect(await line(page)).toBe(calm);
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
  expect(await step(page)).toBe("3");
  await say(page, "red");
  await expect(page.getByText("275 points", { exact: true })).toBeVisible();
  expect(await step(page)).toBe("3");
  expect(await stations(page)).toEqual(["common"]);
  await expectUncovered(look(page), kept(page, "Name a color", 275, "1 answer", "Finish"), "data-radio");

  // The result: the radio still, with the lamps the run lit, a mark on the scale for each of the run's answers in the
  // order given, and the points in the look's font.
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  const heading = page.getByRole("heading", { name: "Your answers", exact: true });
  await expect(heading).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  await expect(look(page).getByRole("heading", { name: "Your answers", exact: true })).toBeVisible();
  expect(await wears(page)).toBe("radio");
  expect(await step(page)).toBe("3");
  expect(await lamps(page)).toBe(3);
  await expect(look(page).getByRole("img", { name: "Signal 3 of 3" })).toBeVisible();
  expect(await marks(page)).toEqual(["common", "uncommon", "uncommon", "uncommon", "common", "rare", "common", "common", "uncommon", "uncommon", "rare", "common"]);
  const total = page.getByText("275 points", { exact: true });
  expect(bare(await firstFont(total))).toBe(bare(family));
  await expectUncovered(
    look(page),
    [heading, total, page.getByText("12 answers", { exact: true }), page.locator("#result").getByRole("button", { name: "Share", exact: true }), page.locator("#result > ol"), page.getByRole("timer"), page.getByRole("heading", { name: GAME.name, exact: true })],
    "data-radio",
  );
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // Every font came from the app's own host, and the game's screens asked for one more than Today had: the radio's.
  const host = new URL(localStack().appUrl).host;
  expect([...fonts].map((url) => new URL(url).host).filter((from) => from !== host)).toEqual([]);
  expect(fonts.size - before).toBe(1);
});

// A guest's game is the same screen (src/app/guest-game.tsx), so it wears the look too.
test("a guest's Speed Dial wears the radio, out of a run and in play", { tag: "@visual" }, async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(GAME.path);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(await wears(page)).toBe("radio");
  expect(await step(page)).toBe("0");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await look(page).getByRole("button", { name: "Start", exact: true }).click();
  await expect(look(page).getByRole("heading", { name: "Name an animal", exact: true })).toBeVisible();
  await say(page, "cat");
  expect(await wears(page)).toBe("radio");
  // The box empties before the answer comes back (M23 23i).
  await expect.poll(() => stations(page)).toEqual(["uncommon"]);
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
});
