// Fragments' look, cut paper (docs/milestones/M44-bigger-game-screens.md, 44b and 44d; the look is docs/research/mocks/
// 44a/big-screens.html, Fragments' setup B), marked data-look="cutpaper" on every screen of the game: out of a run a
// card with the blue paper over the cream (44f), in play the whole window. It is in a light and a dark version by
// the theme's color-scheme; the round's letters are in the look's own font
// and the buttons are not; no decoration covers what the player reads or presses; every text is at 4.5 to 1 in both
// versions; nothing moves for a player who asks for less motion; and the font comes from the app's own host, asked for
// only once a Fragments screen is open. The day and its words are this file's own, as the real list isn't in git (as play2.e2e.ts).
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { SUBSTRINGS } from "../src/platform/game";
import { countdown } from "./game";
import { expectUncovered, lowContrast } from "./looks";
import { RUN, signInAndPick } from "./players";
import { localStack } from "../scripts/slot.ts";

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const ROUNDS = ["dk", "dm", "dnp", "drs", "dtv", "dwx", "dyz"];
const WORDS = ["adkb", "admb"];
let today = "";

const game = (page: Page) => page.getByRole("region", { name: SUBSTRINGS.name, exact: true });
// The one look on the screen.
const look = (page: Page) => page.locator("[data-look]").filter({ visible: true });
const wears = (page: Page) => look(page).getAttribute("data-look");
const paper = (page: Page) => look(page).locator("[data-table]").evaluate((el) => getComputedStyle(el).backgroundColor);
// The texts under 4.5 to 1 in each version of the look, the device's light and dark standing for the themes' (a new
// player follows the device: Paper and Night).
async function lowInBoth(page: Page) {
  const low: Record<string, unknown> = {};
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    // A button's colours ease to the new version's (globals.css, the hover rule's transition); read once they have.
    await look(page).evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((moving) => (moving instanceof CSSTransition ? moving.finished : null))));
    low[scheme] = await lowContrast(look(page));
  }
  await page.emulateMedia({ colorScheme: "light" });
  return low;
}
const NONE_LOW = { light: [], dark: [] };
// The animations the look has running or holding their last frame.
const moving = (page: Page) => look(page).evaluate((el) => el.getAnimations({ subtree: true }).length);

const addDay = () =>
  DB.query("insert into private.puzzle (game_id, puzzle_date, content) values ('substrings', $1::date, $2) on conflict do nothing", [today, { format: 1, game_id: "substrings", date: today, rounds: ROUNDS, bonus_letter: "j" }]);
const runOut = async () => {
  await DB.query("update private.run set started_at = started_at - interval '21 seconds' where game_id = 'substrings'");
  await DB.query("update private.question_open set opened_at = opened_at - interval '21 seconds' where game_id = 'substrings'");
};

test.beforeAll(async () => {
  today = (await DB.query<{ d: string }>("select private.today()::text as d")).rows[0].d;
  await DB.query("insert into private.dictionary_word (word_key, spelling, plain, everyday) select w, w, w, true from unnest($1::text[]) as w on conflict do nothing", [WORDS]);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.query("delete from private.guest_run where puzzle_date = $1::date and game_id = 'substrings'", [today]);
  await DB.query("delete from private.puzzle where game_id = 'substrings' and puzzle_date = $1::date", [today]);
  await DB.query("delete from private.dictionary_word where word_key = any($1)", [WORDS]);
  await DB.end();
});

test("Fragments' start card, play screen and result wear cut paper, light and dark, with the look's font on the letters and nothing covered", { tag: "@visual" }, async ({ page }) => {
  test.slow();
  await addDay();
  await page.emulateMedia({ colorScheme: "light" });
  const fonts = new Set<string>();
  page.on("request", (request) => {
    if (request.resourceType() === "font") fonts.add(request.url());
  });
  await page.goto("/");
  await signInAndPick(page, "dq");
  await expect(page.getByRole("heading", { name: "Plor, Today" })).toBeVisible();
  // Today has asked for no font of the look's: the band of the card there wears the look in the app's own font (20o-3).
  await page.evaluate(() => document.fonts.ready);
  const before = fonts.size;

  // The start card.
  await page.goto(SUBSTRINGS.path);
  const start = game(page).getByRole("button", { name: "Start", exact: true });
  await expect(start).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  expect(await wears(page)).toBe("cutpaper");
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  // The game's name in pieces, three of its letters the yellow ones as a round's are in a word, for the eye.
  const sample = look(page).locator('[data-cutpaper="sample"]').filter({ visible: true });
  await expect(sample.locator("[data-letter]")).toHaveText([..."FRAGMENTS"]);
  await expect(sample.locator("[data-held]")).toHaveText([..."RAG"]);
  // On one line on a computer, and FRA over GME over NTS on a phone (the human, 2026-12-26).
  const lines = await sample.locator("text").evaluateAll((letters) =>
    letters.reduce<string[]>((rows, letter, i) => {
      const [box, last] = [letter.getBoundingClientRect(), letters[i - 1]?.getBoundingClientRect()];
      if (last && box.left > last.left) rows[rows.length - 1] += letter.textContent;
      else rows.push(letter.textContent!);
      return rows;
    }, []),
  );
  expect(lines).toEqual(page.viewportSize()!.width < 768 ? ["FRA", "GME", "NTS"] : ["FRAGMENTS"]);
  await expectUncovered(look(page), [start, game(page).getByRole("button", { name: "How to play" }), game(page).getByText("7 rounds, 20 seconds each.")], "data-cutpaper");
  const light = await paper(page);
  await page.emulateMedia({ colorScheme: "dark" });
  const dark = await paper(page);
  expect(dark).not.toBe(light);
  // The dark version's backing paper is the darker of the two; the cream sheet on it is the same in both, as paper is.
  const lightness = (rgb: string) => Math.max(...rgb.match(/\d+/g)!.slice(0, 3).map(Number));
  expect(lightness(dark)).toBeLessThan(lightness(light));
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  // The name's pieces snap together as it opens; with Reduce motion on, nothing moves (WCAG 2.2 2.3.3).
  await page.reload();
  await expect(start).toBeVisible();
  expect(await moving(page)).toBeGreaterThan(0);
  // It is on as the card opens, as a player has it: a glide already begun (cut-paper.tsx, useGlide) would play out.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(start).toBeVisible();
  expect(await moving(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // The play screen: the round's letters in the look's font, which the page has loaded, and a button in the app's own.
  await start.click();
  const letters = game(page).getByText("dk", { exact: true });
  await expect(letters).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  expect(await wears(page)).toBe("cutpaper");
  await expect(look(page).getByText("dk", { exact: true })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const family = (await look(page).evaluate((el) => getComputedStyle(el).getPropertyValue("--font-cutpaper"))).split(",")[0].trim();
  expect(family).toMatch(/lilita/i);
  const bare = (name: string) => name.replace(/["']/g, "");
  expect(bare((await letters.evaluate((el) => getComputedStyle(el).fontFamily)).split(",")[0])).toBe(bare(family));
  expect(await page.evaluate((name) => [...document.fonts].some((face) => face.status === "loaded" && face.family.replace(/["']/g, "") === name), bare(family))).toBe(true);
  const tryButton = game(page).getByRole("button", { name: "Try", exact: true });
  for (const control of [tryButton, page.getByLabel("Your word"), page.getByRole("button", { name: "How to play" })]) {
    expect(await control.evaluate((el) => getComputedStyle(el).fontFamily)).not.toMatch(/lilita/i);
  }
  // The score is in the look's font too.
  const score = game(page).locator("p:has(small) b");
  expect(await score.evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/lilita/i);

  // A try that is refused shows why: the last try, kept clear with the rest. Before any try its slip is empty but still
  // there for a screen reader: a live region that was hidden when its text arrives is not read out by some of them
  // (docs/milestones/M14-14b-21-screen-readers.md).
  const box = page.getByLabel("Your word");
  expect(await game(page).locator('p[role="status"]:empty').evaluateAll((slips) => slips.map((el) => getComputedStyle(el).visibility))).toEqual(["visible"]);
  await box.fill("zzzqqqzz");
  await box.press("Enter");
  const reason = game(page).getByRole("status").filter({ hasText: "Not in the dictionary." });
  await expect(reason).toBeVisible();
  // The refused word's pieces are gone and the round's letters lie on the slip again, in the look's font.
  const lying = game(page).locator("[data-pieces]");
  await expect(lying.locator("g[data-letter]")).toHaveCount(2);
  expect(await lying.locator("text").first().evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/lilita/i);
  await expectUncovered(look(page), [letters, lying, score, page.getByRole("timer"), box, reason, game(page).getByText("Letters used: 0 of 26"), tryButton], "data-cutpaper");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // A word: its sentence and Next, with the look's own motion.
  await page.waitForTimeout(600);
  await box.fill("adkb");
  await box.press("Enter");
  const next = game(page).getByRole("button", { name: "Next", exact: true });
  await expect(next).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  expect(await moving(page)).toBeGreaterThan(0);
  await expectUncovered(look(page), [game(page).locator("p:not([role='status'])", { hasText: "adkb +25" }), score, game(page).getByText("Letters used: 4 of 26"), next], "data-cutpaper");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // With Reduce motion on, the same moment has nothing moving (WCAG 2.2 2.3.3).
  await page.emulateMedia({ reducedMotion: "reduce" });
  await next.click();
  await expect(game(page).getByText("dm", { exact: true })).toBeVisible();
  expect(await moving(page)).toBe(0);
  await box.fill("zzzqqqzz");
  await box.press("Enter");
  await expect(game(page).getByRole("status").filter({ hasText: "Not in the dictionary." })).toBeVisible();
  expect(await moving(page)).toBe(0);
  await page.waitForTimeout(600);
  await box.fill("admb");
  await box.press("Enter");
  await expect(next).toBeVisible();
  expect(await moving(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // The other five rounds run out in the database, as play2.e2e.ts's do.
  for (let round = 3; round <= 7; round++) {
    await next.click();
    await expect(page.getByText(`Round ${round} of 7`)).toBeVisible();
    await runOut();
    await box.fill("adkb");
    await box.press("Enter");
    await expect(game(page).locator("[data-tier='missed']")).toBeVisible();
    // The line about the clock lies clear of the bonus piece above it.
    const [line, bonus] = await Promise.all([game(page).locator("[data-tier='missed']").boundingBox(), game(page).getByText("Bonus letter").first().boundingBox()]);
    expect(line!.y).toBeGreaterThanOrEqual(bonus!.y + bonus!.height);
  }
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // The result.
  await game(page).getByRole("button", { name: "See results", exact: true }).click();
  const heading = game(page).getByRole("heading", { name: "Your score" });
  await expect(heading).toBeVisible();
  await expect(look(page)).toHaveCount(1);
  expect(await wears(page)).toBe("cutpaper");
  await expect(look(page).getByRole("heading", { name: "Your score" })).toBeVisible();
  // The points are pieces of the paper, on the same blue table as the start screen's name (the human, 2026-12-26: "make it
  // look similar to the start page as well").
  const total = (await game(page).getByText(/^\d+ points$/).textContent())!.replace(" points", "");
  await expect(look(page).locator("[data-table] [data-digits] [data-letter]")).toHaveText([...total]);
  // Loose pieces may lie under them, never over: the topmost thing at each digit's middle is the digit's own piece.
  expect(
    await look(page).locator("[data-digits] [data-letter]").evaluateAll((digits) =>
      digits.map((digit) => {
        const box = digit.querySelector("text")!.getBoundingClientRect();
        const stack = document.elementsFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        // The day's Dabloons may be shown over the whole page just then.
        return digit.contains(stack.find((el) => el.closest("[data-table]")) ?? null);
      }),
    ),
  ).toEqual([...total].map(() => true));
  await expectUncovered(look(page), [heading, game(page).getByRole("definition").last(), game(page).getByRole("list", { name: "Your rounds" })], "data-cutpaper");
  expect(await lowInBoth(page)).toEqual(NONE_LOW);

  // With Reduce motion on, the ending's pieces are still too as it opens.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(heading).toBeVisible();
  expect(await moving(page)).toBe(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  // The rounds' words start at one edge and their points end at one, at every size; the score and the rounds are side by
  // side once the card is wide, and one under the other before that (the human, 2026-12-25: "the unused space").
  const rounds = game(page).getByRole("list", { name: "Your rounds" });
  const points = rounds.getByRole("img", { name: /^\d+ points$/ });
  const size = page.viewportSize()!;
  for (const [width, beside] of [[size.width, false], [1920, true]] as const) {
    await page.setViewportSize({ width, height: size.height });
    await expect(points).toHaveCount(2);
    const ends = await points.evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().right)));
    const starts = await rounds.locator("b").evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().left)));
    expect([new Set(ends).size, new Set(starts).size]).toEqual([1, 1]);
    const [score, list] = [(await game(page).getByRole("definition").last().boundingBox())!, (await rounds.boundingBox())!];
    expect(list.x > score.x + score.width).toBe(beside);
  }
  await page.setViewportSize(size);

  // Every font came from the app's own host, and Fragments' screens asked for one more than Today had: the cut paper's.
  const host = new URL(localStack().appUrl).host;
  expect([...fonts].map((url) => new URL(url).host).filter((from) => from !== host)).toEqual([]);
  expect(fonts.size - before).toBe(1);
});

// A guest's game is the same screen (src/app/guest-game.tsx), so it wears the looks too.
test("a guest's Fragments wears cut paper, out of a run and in play", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(SUBSTRINGS.path);
  await expect(look(page).getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
  await look(page).getByRole("button", { name: "Start", exact: true }).click();
  await expect(look(page).getByText("dk", { exact: true })).toBeVisible();
  expect(await lowInBoth(page)).toEqual(NONE_LOW);
});

// 44b: the round fills the play frame, and the word is built from pieces of paper as it is typed
// (docs/milestones/M44-bigger-game-screens.md, 44b, criteria 1 to 4).
test("in play the word is pieces of paper that follow the typing, beside the letters and rounds on a computer", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, "dp");
  await page.goto(SUBSTRINGS.path);
  await game(page).getByRole("button", { name: "Start", exact: true }).click();
  const box = page.getByLabel("Your word");
  await expect(box).toBeFocused();
  // The pieces on the slip that are not dropping off, as their letters; the yellow ones are the round's own.
  const pieces = () => game(page).locator("[data-pieces] g:not([data-gone])").evaluateAll((all) => all.map((g) => g.getAttribute("data-letter")).join(""));
  const yellow = () => game(page).locator("[data-pieces] g[data-held]").evaluateAll((all) => all.map((g) => g.getAttribute("data-letter")).join(""));
  // Before a letter is typed the round's letters lie there, joined.
  expect([await pieces(), await yellow()]).toEqual(["dk", "dk"]);
  const tag = game(page).getByText("needs dk", { exact: true });
  await expect(tag).toHaveCSS("opacity", "0");

  // A piece a letter typed; the round's letters are yellow once the word holds them, and until then the tag says them.
  await box.pressSequentially("ad");
  expect([await pieces(), await yellow()]).toEqual(["ad", ""]);
  await expect(tag).toHaveCSS("opacity", "1");
  expect(await lowContrast(look(page))).toEqual([]);
  await box.pressSequentially("kj");
  expect([await pieces(), await yellow()]).toEqual(["adkj", "dk"]);
  await expect(tag).toHaveCSS("opacity", "0");
  // The word holds the bonus letter, so the bonus piece says what it pays; its tag reads at 4.5 to 1 like the rest.
  const bonus = game(page).locator("p", { hasText: "Bonus letter j" });
  await expect(bonus.getByRole("img", { name: "120 points" })).toBeVisible();
  expect(await lowContrast(look(page))).toEqual([]);
  // A deleted letter's piece goes, and the bonus piece's tag with its letter.
  await box.press("Backspace");
  await expect.poll(pieces).toBe("adk");
  await expect(game(page).locator("[data-pieces] g[data-gone]")).toHaveCount(0);
  await expect(bonus.getByRole("img")).toHaveCount(0);

  // The frame's column is wider than a phone's 430px wherever the window is, and on a computer the sheet of letters and
  // rounds is beside the word, with the whole round in the window; on a phone it is under it.
  const wide = page.viewportSize()!.width >= 1280;
  const [slip, sheet] = [(await game(page).locator("[data-pieces]").boundingBox())!, (await game(page).getByRole("list", { name: "Rounds so far" }).boundingBox())!];
  expect(sheet.x > slip.x + slip.width).toBe(wide);
  if (wide) {
    expect((await game(page).boundingBox())!.width).toBeGreaterThan(430);
    expect(await page.locator("[data-look] > div").evaluate((frame) => frame.scrollHeight <= frame.clientHeight)).toBe(true);
  }

  // The word that counts is on the slip in pieces still, all joined, and on its line of the rounds.
  await box.fill("adkb");
  await box.press("Enter");
  await expect(game(page).getByRole("button", { name: "Next", exact: true })).toBeVisible();
  expect([await pieces(), await yellow()]).toEqual(["adkb", "dk"]);
  const rounds = game(page).getByRole("list", { name: "Rounds so far" }).getByRole("listitem");
  await expect(rounds.first()).toContainText("adkb");
  // The rounds to come are only their numbers: no letters before a round opens.
  expect((await rounds.allTextContents()).slice(1)).toEqual(["2", "3", "4", "5", "6", "7"]);
  if (wide) expect(await page.locator("[data-look] > div").evaluate((frame) => frame.scrollHeight <= frame.clientHeight)).toBe(true);
});

// Nothing in play moves in steps (the human, 2026-12-27: "fps looks so choppy"): the clock's line drains between the seconds, and a
// typed letter, which moves and resizes the whole row, carries the pieces to their new places from where they lay.
test("in play the clock drains between the seconds and the word glides as a letter is typed", { tag: "@visual" }, async ({ page }) => {
  await addDay();
  await page.goto("/");
  await signInAndPick(page, "dg");
  await page.goto(SUBSTRINGS.path);
  await game(page).getByRole("button", { name: "Start", exact: true }).click();
  const box = page.getByLabel("Your word");
  await expect(box).toBeFocused();

  // The line's widths over most of a second: one or two when it steps with the number, many when it drains.
  const widths = await countdown(page).fill.evaluate(async (fill) => {
    const seen = new Set<number>();
    for (const end = performance.now() + 700; performance.now() < end; await new Promise(requestAnimationFrame)) seen.add(fill.getBoundingClientRect().width);
    return seen.size;
  });
  expect(widths).toBeGreaterThan(4);
  // And it is where the seconds say: at most a second past the share set as the number last changed.
  const { shown, set } = await countdown(page).fill.evaluate((fill) => ({ shown: fill.getBoundingClientRect().width / fill.parentElement!.clientWidth, set: Number(/scaleX\(([\d.e-]+)\)/.exec((fill as HTMLElement).style.transform)![1]) }));
  expect(shown).toBeLessThanOrEqual(set + 0.01);
  expect(shown).toBeGreaterThan(set - 0.08);

  // Where the seventh piece's letter is drawn on the screen, before an eighth is added, in the same moment as it is, and once
  // everything has settled.
  await box.pressSequentially("abcdefg");
  const x = () => game(page).locator("[data-pieces] text").nth(6).evaluate((text) => (text as SVGTextElement).getScreenCTM()!.e);
  const settled = () => game(page).locator("[data-pieces]").evaluate((svg) => Promise.all(svg.getAnimations({ subtree: true }).map((moving) => moving.finished)));
  await settled();
  const [before, during] = await box.evaluate(async (input) => {
    const at = () => document.querySelectorAll<SVGTextElement>("[data-look] [data-pieces] text")[6].getScreenCTM()!.e;
    const from = at();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "abcdefgh");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await Promise.resolve();
    if (document.querySelectorAll("[data-look] [data-pieces] g[data-letter]").length !== 8) throw new Error("the letter isn't drawn yet");
    return [from, at()];
  });
  await settled();
  expect(Math.abs((await x()) - before)).toBeGreaterThan(5);
  expect(Math.abs(during - before)).toBeLessThan(1);

  // Two letters deleted one right after the other both drop off, and then both are gone.
  const dropping = await box.evaluate(async (input) => {
    for (const text of ["abcdefg", "abcdef"]) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, text);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      await Promise.resolve();
    }
    return [...document.querySelectorAll("[data-look] [data-pieces] g[data-gone]")].map((g) => g.getAttribute("data-letter")).join("");
  });
  expect(dropping).toBe("gh");
  await expect(game(page).locator("[data-pieces] g[data-gone]")).toHaveCount(0);

  // On Enter the word's pieces start to join from where they lay loose.
  await box.fill("adkb");
  await settled();
  await game(page).evaluate((section) => {
    const at = () => [...section.querySelectorAll<SVGTextElement>("[data-pieces] text")].map((text) => text.getScreenCTM()!.e);
    const lay = at();
    new MutationObserver((_, watching) => {
      if (section.querySelector("form")) return;
      watching.disconnect();
      (window as unknown as { jumps: number[] }).jumps = at().map((x, i) => Math.abs(x - lay[i]));
    }).observe(section, { childList: true, subtree: true });
  });
  await box.press("Enter");
  await expect(game(page).getByRole("button", { name: "Next", exact: true })).toBeVisible();
  const jumps = await page.evaluate(() => (window as unknown as { jumps: number[] }).jumps);
  expect(jumps).toHaveLength(4);
  // A letter stands up to 5 units clear of an end piece's knob, which the snap takes off (cut-paper.tsx).
  expect(Math.max(...jumps)).toBeLessThan(8);
});
