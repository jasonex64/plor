// A Favorites match in real browsers (docs/milestones/M33-33c-match.md, Acceptance criteria, 33c-2): eight players, two of
// them signed in, and a ninth watching play one from Start to its end by pressing what the page offers, while one drops
// and comes back and the host leaves; and one nobody clicks in reaches its end by the pages' own clocks. Each match's
// state is read from the database only to know whose turn it is. The rules are src/live/favorites/'s own tests'.
import { expect as patiently, test, type Browser, type Page } from "@playwright/test";
import { Pool } from "pg";
import { RUN, signInAndPick } from "./players";
import { LIVE_HERE_MS } from "../src/config/tunables";
import type { Match } from "../src/live/favorites/match";
import { localStack } from "../scripts/slot.ts";

// A page that misses a "changed" catches up when it next asks, at most LIVE_HERE_MS later, so everything is waited for that
// long, and Playwright's own 5 s more. It does happen: the local stack's Realtime drops its database connection ten minutes
// after each start ("Rebalancing Tenant database connection" in its log), and what is sent in the next 3 s is lost.
const expect = patiently.configure({ timeout: LIVE_HERE_MS + 5_000 });

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const codes: string[] = [];
test.afterAll(async () => {
  await DB.query("delete from private.live_room where code = any($1)", [codes]);
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await DB.end();
});

// An IP of its own for each test, as in live-rooms.e2e.ts.
let ip = 0;
const newIp = () => `10.34.${Date.now() % 250}.${++ip}`;
const from = (page: Page, address: string) =>
  page.route("**/api/live/**", (route) => route.continue({ headers: { ...route.request().headers(), "x-forwarded-for": address } }));
// still: under reduced motion, so a press needn't wait for a swaying card, and nine pages don't all draw at once.
async function friend(browser: Browser, address: string, still = false): Promise<Page> {
  const page = await (await browser.newContext({ reducedMotion: still ? "reduce" : "no-preference" })).newPage();
  await from(page, address);
  return page;
}
// Typed again until it is kept: what is typed before the page has started up is lost.
async function enter(page: Page, name: string, go: string): Promise<void> {
  await expect(async () => {
    await page.getByLabel("Your name").fill(name);
    await expect(page.getByRole("button", { name: go })).toBeEnabled();
    await expect(page.getByLabel("Your name")).toHaveValue(name);
  }).toPass();
  await page.getByRole("button", { name: go }).click();
}
async function makeRoom(page: Page, name: string): Promise<string> {
  await page.goto("/live/biggest-fan");
  await enter(page, name, "Make a room");
  await expect(page).toHaveURL(/\/live\/[A-Z]{4}$/);
  const code = page.url().slice(-4);
  codes.push(code);
  return code;
}
async function join(page: Page, code: string, name: string): Promise<void> {
  await page.goto(`/live/${code}`);
  await enter(page, name, "Join");
  await expect(page.getByRole("button", { name: "Leave the room" })).toBeVisible();
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const hand = (page: Page) => page.getByRole("group", { name: "Your hand" }).getByRole("button");
// As a finger does it, at the card's left edge: on a phone the cards of a hand lie over one another, a raised one over its
// neighbour too, and the hand itself works out whose edge was pressed, which a locator's own click would refuse to try.
// Only once the card and the hand it is in lie still: a card is dealt in from somewhere else, and after a reveal the hand
// comes up from under the window's edge.
async function raise(page: Page, n: number): Promise<void> {
  const card = hand(page).nth(n);
  await card.evaluate(async (e) => {
    const moving = [e, e.parentElement!].flatMap((el) => el.getAnimations()).filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
    await Promise.allSettled(moving.map((a) => a.finished));
  });
  const box = (await card.boundingBox())!;
  await page.mouse.click(box.x + 12, box.y + 40);
}
const stateOf = async (code: string): Promise<Match> =>
  (await DB.query<{ state: Match }>("select m.state from private.live_match m join private.live_room r on r.id = m.room_id where r.code = $1 and m.ended_at is null", [code])).rows[0].state;
// The step's time ends this soon, and every page is told to look. Only the step the test saw: the pages can have closed it
// by now, and the next one's time is its own.
async function hurry(code: string, step: number, ms: number): Promise<void> {
  await DB.query("update private.live_match m set deadline = clock_timestamp() + make_interval(secs => $2::float8 / 1000) from private.live_room r where r.id = m.room_id and r.code = $1 and m.ended_at is null and (m.state->>'step')::int = $3", [code, ms, step]);
  await DB.query("select private.nudge_live_room(id) from private.live_room where code = $1", [code]);
}
const nextStep = (code: string, step: number) => expect.poll(async () => (await stateOf(code)).step, { timeout: 20_000 }).toBeGreaterThan(step);

// What is wrong with a table as it is drawn: two players or two places over each other, one off the window, an answer cut
// off or written under 11px, a page wider than its window.
function wrongs(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const out: string[] = [];
    const seen = [...document.querySelectorAll<HTMLElement>("[data-seat], [data-spot]")].filter((e) => e.offsetWidth).map((e) => ({ e, r: e.getBoundingClientRect() }));
    if (!seen.length && !document.querySelector("[class*=cAns]")) out.push("no table");
    const over = 1.5; // the crayon lines' wobble
    seen.forEach(({ e, r }, i) => {
      if (r.left < -over || r.right > innerWidth + over || r.top < -over || r.bottom > innerHeight + over) out.push(`off the window: ${e.textContent}`);
      for (const { e: other, r: o } of seen.slice(i + 1))
        if (!e.contains(other) && !other.contains(e) && r.left < o.right - over && r.right > o.left + over && r.top < o.bottom - over && r.bottom > o.top + over) out.push(`${e.textContent} over ${other.textContent}`);
    });
    // Every answer but the hand's, whose cards show theirs down their edge when they lie close.
    for (const box of document.querySelectorAll<HTMLElement>("[class*=cAns]")) {
      if (box.closest("[aria-label='Your hand']") || !box.clientHeight) continue;
      const words = box.firstElementChild as HTMLElement;
      if (words.scrollWidth > words.clientWidth + over || words.offsetHeight > box.clientHeight + over) out.push(`cut off: ${words.textContent}`);
      if (parseFloat(getComputedStyle(box).fontSize) < 11) out.push(`too small: ${words.textContent}`);
    }
    if (document.documentElement.scrollWidth > innerWidth) out.push("wider than the window");
    return out;
  });
}

// Answers as long as they may be, and short ones.
const WORDS = ["Chocolate chip cookies!!", "Pineapple", "Thunderstorms at night", "Grilled cheese sandwich", "Uno", "Long walks on the beach", "Mint chip", "Karaoke power ballads"];

test("eight friends play a whole match while a ninth watches, one drops and comes back, and the host leaves", { tag: "@visual" }, async ({ page, browser }) => {
  // Six tricks of eight turns each, and nine pages: about two minutes here.
  test.setTimeout(6 * 60_000);
  const address = newIp();
  const host = await friend(browser, address, true);
  await from(page, address);
  const others = await Promise.all(Array.from({ length: 6 }, () => friend(browser, address, true)));
  const ivy = await friend(browser, address);
  for (const [i, tag] of ["ma", "mb"].entries()) {
    await others[i].goto("/");
    await signInAndPick(others[i], `${tag}${test.info().project.name === "phone" ? "p" : ""}`);
  }
  const code = await makeRoom(host, "Ann");
  await join(page, code, "Bea");
  const names = ["Cal", "Dee", "Eli", "Fay", "Gus", "Hal"];
  await Promise.all(others.map((p, i) => join(p, code, names[i])));

  // The host sets the match up, and everyone else sees it, with nothing to change.
  // Slow: a turn is longer than a page that missed its start takes to catch up.
  await host.getByLabel("Timer").selectOption({ label: "Slow" });
  await host.getByLabel("Round 2").selectOption({ label: "Pairs" });
  await expect(page.getByLabel("Game settings")).toContainText("Pairs");
  await expect(page.getByRole("combobox")).toHaveCount(0);
  await expect(host.getByRole("list", { name: "Players" }).getByText("Hal")).toBeVisible();
  await button(host, "Start").click();
  await expect(page.getByRole("region", { name: "Write categories" })).toBeVisible();
  // Mid-match, so she watches.
  await join(ivy, code, "Ivy");

  const pageOf = new Map<number, Page>();
  const { players } = await stateOf(code);
  const { rows } = await DB.query<{ id: number; name: string }>("select id::int as id, name from private.live_player where id = any($1)", [players.map((p) => p.id)]);
  const seats = new Map([["Ann", host], ["Bea", page], ...names.map((name, i) => [name, others[i]] as const)]);
  for (const { id, name } of rows) pageOf.set(id, seats.get(name)!);
  const idOf = (name: string) => rows.find((r) => r.name === name)!.id;
  const playing = () => [...pageOf.values()];

  await Promise.all(
    playing().map(async (p, i) => {
      for (const n of [1, 2, 3]) await p.getByLabel(`Category ${n}`).fill(`Things ${i} likes ${n}`);
      await button(p, "Done").click();
    }),
  );
  await Promise.all(
    playing().map(async (p) => {
      const pick = p.getByRole("region", { name: "Pick a category" });
      for (const n of [1, 2, 3]) {
        await expect(pick.getByText(`${n} of 3`)).toBeVisible();
        await pick.getByRole("button").first().click();
      }
    }),
  );
  await Promise.all(
    playing().map(async (p, i) => {
      const answer = p.getByRole("region", { name: "Answer" });
      for (const l of [0, 1, 2]) {
        await answer.getByRole("tab").nth(l).click();
        for (const [k, name] of ["Favorite number 1", "Favorite number 2", "Favorite number 3", "Favorite number 4", "Favorite number 5", "The one you hate"].entries())
          await answer.getByLabel(name, { exact: true }).fill(WORDS[(i + l * 3 + k) % WORDS.length]);
      }
      await button(p, "Done").click();
    }),
  );

  const looked = new Set<string>();
  for (let state = await stateOf(code); state.phase !== "end"; state = await stateOf(code)) {
    const { phase, step, round, trick } = state;
    const cameras = [page, ivy];
    if (phase === "trick") {
      const turn = state.players[(state.starts + state.laid.length) % state.players.length].id;
      const p = pageOf.get(turn);
      if (p) {
        // Read off the whole page, so a failure prints what this player saw instead.
        await expect(p.locator("body")).toContainText("Your turn");
        for (let n = 0; n <= round; n++) await raise(p, n * 2);
        await expect(p.getByRole("group", { name: "Your hand" }).getByRole("button", { pressed: true })).toHaveCount(round + 1);
        await button(p, round ? "Play 2" : "Play").click();
      } else await hurry(code, step, 0);
      // Seven of the eight have laid: the table at its fullest while the hand is up.
      if (state.laid.length === 6 && trick === 0) for (const p of cameras) await expect.poll(() => wrongs(p)).toEqual([]);
      if (round === 0 && trick === 1 && state.laid.length === 7) {
        // Eli's page is gone, and back in the same seat with the same cards, less one just laid.
        await nextStep(code, step);
        const eli = idOf("Eli");
        const context = pageOf.get(eli)!.context();
        const cards = (await stateOf(code)).players.find((p) => p.id === eli)!.hand.map((c) => c.text).sort();
        await pageOf.get(eli)!.close();
        const back = await context.newPage();
        await from(back, address);
        await back.goto(`/live/${code}`);
        pageOf.set(eli, back);
        await expect(hand(back)).toHaveCount(cards.length);
        const held = await hand(back).evaluateAll((all) => all.map((e) => e.getAttribute("aria-label")!));
        for (const text of cards) expect(held.some((label) => label.startsWith(text))).toBe(true);
      }
    } else if (phase === "reveal") {
      // The first of each round is watched to its Next; the others are cut short.
      if (looked.has(`${round}`)) await hurry(code, step, 0);
      else {
        looked.add(`${round}`);
        await expect(page.getByText(/ takes? it|tie,|match,/).first()).toBeVisible({ timeout: 15_000 });
        for (const p of cameras) await expect.poll(() => wrongs(p)).toEqual([]);
        await Promise.all(playing().map((p) => button(p, "Next").click({ timeout: 20_000 })));
      }
    } else if (phase === "swap") {
      if (trick === 0) {
        // Between the rounds the host goes: Bea, there longest, takes over, and the server plays for Ann.
        await button(host, "Leave the room").click();
        await expect(button(page, "End the match")).toBeVisible();
        pageOf.delete(idOf("Ann"));
      }
      // The database is a step ahead of the pages: a card pressed before its page has the step too does something else.
      await expect(page.getByText(/^Swap up to/)).toBeVisible();
      await raise(page, 0);
      await button(page, "Swap 1").click();
      await Promise.all(playing().filter((p) => p !== page).map((p) => button(p, "Keep all").click()));
    } else if (phase === "stack") {
      await Promise.all(
        playing().map(async (p) => {
          await expect(p.getByText(/^Lay \d/)).toBeVisible();
          for (const n of [1, 2]) {
            await raise(p, 0);
            await expect(p.getByRole("button", { name: new RegExp(`^${n}: `) })).toBeVisible();
          }
          if (p === page) await expect.poll(() => wrongs(p)).toEqual([]);
          await button(p, "Lock in").click();
        }),
      );
    } else if (phase === "stackReveal") {
      await expect(page.getByRole("group", { name: "Your stack" })).toBeVisible();
      // Every card that turns has turned by the time Next is there.
      await expect(button(page, "Next")).toBeVisible({ timeout: 40_000 });
      for (const p of cameras) await expect.poll(() => wrongs(p)).toEqual([]);
      await Promise.all(playing().map((p) => button(p, "Next").click()));
    } else await hurry(code, step, 0);
    await nextStep(code, step);
  }

  // Everyone sees the same end, the one watching too, and Bea may play again.
  const scores = (await stateOf(code)).players.map((p) => p.score).sort((a, b) => b - a);
  for (const p of [...playing(), ivy]) {
    await expect(p.getByRole("heading", { name: "Final scores" })).toBeVisible();
    await expect(p.getByRole("heading", { name: "Real lists" })).toBeVisible();
    expect(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  await expect(page.getByRole("region", { name: "End" })).toContainText(String(scores[0]).replace("-", "\u2212"));
  await expect(button(others[0], "Play again")).toHaveCount(0);
  await button(page, "Play again").click();
  // Ivy has the seat Ann left.
  await expect(ivy.getByRole("region", { name: "Write categories" }).getByLabel("Category 1")).toBeVisible();
  await button(page, "End the match").click();
  await button(page, "End match").click();
  await expect(button(ivy, "Copy link")).toBeVisible();
});

test("a match nobody clicks in reaches its end by the clock, with what was half typed in it, and holds still under reduced motion", async ({ page, browser }) => {
  test.setTimeout(4 * 60_000);
  const address = newIp();
  await from(page, address);
  const code = await makeRoom(page, "Ann");
  const friends = await Promise.all(["Bea", "Cal"].map(async (name) => {
    const p = await friend(browser, address);
    await join(p, code, name);
    return p;
  }));
  // Both sizes in one run, with three at the table.
  await page.setViewportSize({ width: 1280, height: 720 });
  await friends[1].setViewportSize({ width: 390, height: 844 });
  await page.getByLabel("Final").selectOption({ label: "Off" });
  await page.getByLabel("Round 2").selectOption({ label: "Pairs" });
  await friends[0].emulateMedia({ reducedMotion: "reduce" });
  const moving = (p: Page) => p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length + document.querySelectorAll("[data-f]").length);
  await expect(button(page, "Start")).toBeEnabled();
  await button(page, "Start").click();
  await page.getByLabel("Category 1").fill("Half a categ");
  // Enter goes on to the next field, and sends nothing.
  await page.getByLabel("Category 1").press("Enter");
  await expect(page.getByLabel("Category 2")).toBeFocused();

  for (let state = await stateOf(code); state.phase !== "end"; state = await stateOf(code)) {
    if (state.phase === "answer") await page.getByLabel("Favorite number 1").fill("Half an ans");
    if (state.phase === "trick" && state.laid.length === 0) {
      await expect.poll(() => moving(friends[0])).toBe(0);
      expect(await moving(page)).toBeGreaterThan(0);
    }
    if (state.phase === "reveal" || (state.phase === "trick" && state.laid.length === 2)) for (const p of [page, friends[1]]) await expect.poll(() => wrongs(p)).toEqual([]);
    // Two seconds of it are the server's grace: the page's own clock runs out, it sends what it has, and asks.
    await hurry(code, state.step, 2_200);
    await nextStep(code, state.step);
  }
  expect((await stateOf(code)).players[0].written[0]).toBe("Half a categ");
  const end = page.getByRole("region", { name: "End" });
  await expect(end).toBeVisible();
  await end.getByRole("tab", { name: "You: real lists" }).click();
  await expect(end.getByText("Half an ans")).toBeVisible();
});
