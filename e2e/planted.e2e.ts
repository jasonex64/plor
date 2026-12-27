// A Planted match in real browsers (docs/milestones/M36-36b-match.md and M36-36d-new-look.md, Acceptance criteria): four friends make a room,
// set its clock and play a match from Start to its end by pressing what the page offers, three rounds of writing,
// guessing and reviews that play by themselves; then they play again and nobody touches a thing, and the pages' own
// clocks take that match to its end. The match's state is read from the database only to know the step and to end a
// step's time early. The rules are src/live/planted/'s own tests'.
import {
  expect as patiently,
  test,
  type Browser,
  type Page,
} from "@playwright/test";
import { Pool } from "pg";
import { enterRoom, RUN, signInAndPick } from "./players";
import { LIVE_HERE_MS, LIVE_NAME_MAX_LENGTH } from "../src/config/tunables";
import type { Match } from "../src/live/planted/match";
import { localStack } from "../scripts/slot.ts";

// A page that misses a "changed" catches up when it next asks, at most LIVE_HERE_MS later, so everything is waited for
// that long, and Playwright's own 5 s more (e2e/live-match.e2e.ts has why).
const expect = patiently.configure({ timeout: LIVE_HERE_MS + 5_000 });

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
const codes: string[] = [];
test.afterAll(async () => {
  await DB.query("delete from private.live_room where code = any($1)", [codes]);
  await DB.query("delete from auth.users where email like $1", [
    `${RUN}-%@example.test`,
  ]);
  await DB.end();
});

// Every page is under reduced motion: a strip of paper sways for ever, and Playwright presses nothing that moves.
test.use({ contextOptions: { reducedMotion: "reduce" } });

// An IP of its own for the test, as in live-rooms.e2e.ts.
const address = `10.36.${Date.now() % 250}.1`;
const from = (page: Page) =>
  page.route("**/api/live/**", (route) =>
    route.continue({
      headers: { ...route.request().headers(), "x-forwarded-for": address },
    }),
  );
async function friend(browser: Browser): Promise<Page> {
  const page = await (
    await browser.newContext({ reducedMotion: "reduce" })
  ).newPage();
  await from(page);
  return page;
}
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });
const heading = (page: Page, name: string | RegExp) =>
  page.getByRole("heading", { name });
const stateOf = async (code: string): Promise<Match> =>
  (
    await DB.query<{ state: Match }>(
      "select m.state from private.live_match m join private.live_room r on r.id = m.room_id where r.code = $1 and m.ended_at is null",
      [code],
    )
  ).rows[0].state;
// The step's time ends this soon, and every page is told to look. Only the step the test saw.
async function hurry(code: string, step: number, ms: number): Promise<void> {
  await DB.query(
    "update private.live_match m set deadline = clock_timestamp() + make_interval(secs => $2::float8 / 1000) from private.live_room r where r.id = m.room_id and r.code = $1 and m.ended_at is null and (m.state->>'step')::int = $3",
    [code, ms, step],
  );
  await DB.query(
    "select private.nudge_live_room(id) from private.live_room where code = $1",
    [code],
  );
}
const nextStep = (code: string, step: number) =>
  expect
    .poll(async () => (await stateOf(code)).step, { timeout: 30_000 })
    .toBeGreaterThan(step);
// Nothing on a Planted page is wider than its window, and its bar holds the scores without pushing the page sideways.
const fits = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth <= innerWidth &&
      [...document.querySelectorAll("main")].every(
        (m) => m.scrollWidth <= m.clientWidth + 1,
      ),
  );

test(
  "four friends play a whole Planted match, then one more that nobody touches",
  { tag: "@visual" },
  async ({ page, browser }) => {
    // Three rounds of two clippings, each sentence reviewed on the server's clock: about three minutes here.
    test.setTimeout(8 * 60_000);
    const phone = test.info().project.name === "phone";
    await from(page);
    const pages = [
      page,
      ...(await Promise.all([1, 2, 3].map(() => friend(browser)))),
    ];
    const names = ["Ann", "Bea", "Cal", "Dee"];
    for (const [i, p] of pages.entries()) {
      await p.goto("/");
      await signInAndPick(p, `q${"abcd"[i]}${phone ? "p" : ""}`);
    }
    const [host, ...others] = pages;
    // A press that can't land fails there and then, not at the end of the test's own time.
    for (const p of pages) p.setDefaultTimeout(LIVE_HERE_MS + 5_000);

    // The Live tab's tile opens Planted's own page, which makes a Planted room at an address that says so.
    await host.goto("/live");
    await host
      .getByRole("region", { name: "Planted" })
      .getByRole("link", { name: "Play" })
      .click();
    await expect(host).toHaveURL(/\/live\/planted$/);
    await expect(host).toHaveTitle(/Planted/);
    await enterRoom(host, names[0], "Make a room");
    await expect(host).toHaveURL(/\/live\/planted\/[A-Z]{4}$/);
    const code = host.url().slice(-4);
    codes.push(code);
    await expect(
      host.getByRole("img", { name: `Room code ${[...code].join(" ")}` }),
    ).toBeVisible();
    // The join form of a Planted link is Planted's, and three players aren't enough.
    await others[0].goto(`/live/planted/${code}`);
    await expect(heading(others[0], "Planted")).toBeVisible();
    await enterRoom(others[0], names[1], "Join");
    await others[1].goto(`/live/planted/${code}`);
    await enterRoom(others[1], names[2], "Join");
    await expect(
      host.getByRole("list", { name: "Players" }).getByText(names[2]),
    ).toBeVisible();
    await expect(button(host, "Start")).toBeDisabled();
    await expect(host.getByText("Needs 4 players")).toBeVisible();
    // A room's plain address works as well: once in, the room says which game it is.
    await others[2].goto(`/live/${code}`);
    await enterRoom(others[2], names[3], "Join");
    await expect(
      others[2].getByRole("list", { name: "Players" }).getByText(names[0]),
    ).toBeVisible();
    await expect(heading(others[2], "Planted")).toBeVisible();

    // The host sets the clocks, and everyone else sees them, with nothing to press.
    const settings = (p: Page) =>
      p.getByRole("group", { name: "Game settings" });
    await settings(host).getByRole("button", { name: "120 s" }).click();
    await settings(host).getByRole("button", { name: "45 s" }).last().click();
    await expect(settings(others[0])).toContainText("120 s");
    await expect(settings(others[0])).toContainText("45 s");
    await expect(settings(others[0]).getByRole("button")).toHaveCount(0);
    for (const p of pages) expect(await fits(p)).toBe(true);
    await button(host, "Start").click();
    await expect(heading(host, "Write your sentence")).toBeVisible();

    const idOf = new Map<Page, number>();
    {
      const { players } = await stateOf(code);
      const { rows } = await DB.query<{ id: number; name: string }>(
        "select id::int as id, name from private.live_player where id = any($1)",
        [players.map((p) => p.id)],
      );
      for (const { id, name } of rows) idOf.set(pages[names.indexOf(name)], id);
    }
    const pageOf = (id: number) => pages.find((p) => idOf.get(p) === id)!;

    for (const round of [0, 1, 2]) {
      // The hand-picked round: everyone gives the next player in their clipping a word, one of them a typed one.
      if (round === 1) {
        await Promise.all(
          pages.map(async (p, i) => {
            await expect(heading(p, /^Pick .+'s word$/)).toBeVisible();
            if (i === 0)
              await p.getByPlaceholder("any one word").fill("Trombone");
            else
              await p
                .locator("button[data-word]")
                .nth(i % 3)
                .click();
            await button(p, "Hand it over").click();
          }),
        );
      }
      // Everyone writes. A sentence without its word can't be pasted in.
      await expect(heading(host, "Write your sentence")).toBeVisible();
      const writing = await stateOf(code);
      expect(writing.phase).toBe("write");
      expect(writing.round).toBe(round);
      if (round === 1)
        expect(
          Object.values(writing.r.gave).filter((g) => "word" in g),
        ).toEqual([{ word: "trombone" }]);
      await Promise.all(
        pages.map(async (p, i) => {
          await expect(heading(p, "Write your sentence")).toBeVisible();
          const clean = writing.r.clean === idOf.get(p);
          await expect(p.getByText("You are clean")).toHaveCount(clean ? 1 : 0);
          const chips = p.locator("[data-word]");
          const need = clean ? 0 : round === 2 ? 2 : 1;
          if (round !== 1)
            for (let n = 0; n < need; n++) await chips.nth(n).click();
          const words = clean
            ? []
            : await chips.evaluateAll(
                (all, count) =>
                  all
                    .slice(0, count)
                    .map((c) => (c as HTMLElement).dataset.word!),
                need,
              );
          const box = p.getByPlaceholder(
            "Type a sentence that fits the story.",
          );
          if (!clean) {
            await box.fill("This one has no secret word in it.");
            await expect(button(p, "Paste it in")).toBeDisabled();
          }
          await box.fill(
            `Player ${i} swears the ${words.join(" and the ") || "whole thing"} had nothing to do with it.`,
          );
          expect(await fits(p)).toBe(true);
          await button(p, "Paste it in").click();
        }),
      );

      // Each clipping is guessed, then reviewed a sentence at a time, with nobody pressing Next.
      for (const [at, group] of writing.r.groups.entries()) {
        await expect
          .poll(async () => (await stateOf(code)).phase)
          .toBe("guess");
        const guessing = await stateOf(code);
        expect(guessing.r.at).toBe(at);
        const readers = pages.filter((p) => !group.includes(idOf.get(p)!));
        // Those whose clipping it is watch the readers, and can give their rival kudos.
        for (const id of group)
          await expect(
            heading(pageOf(id), "The others are reading your clipping"),
          ).toBeVisible();
        await Promise.all(
          readers.map(async (p, i) => {
            await expect(heading(p, "Which word was planted?")).toBeVisible();
            expect(await fits(p)).toBe(true);
            for (const [n, writer] of group.entries()) {
              const strip = p.locator("article").getByRole("button");
              // The first reader calls the first sentence nonsense, which the other pages see at once; otherwise a word
              // of each sentence is circled, two in the double plant.
              if (i === 0 && n === 0 && round === 0)
                await p
                  .getByRole("button", { name: "Nonsense" })
                  .first()
                  .click();
              else {
                const mine = strip
                  .filter({ hasText: n === 0 ? /^Player$/ : /^swears$/ })
                  .nth(n === 0 ? 0 : 1);
                await mine.click();
                if (round === 2)
                  await strip
                    .filter({ hasText: /^nothing$/ })
                    .nth(n)
                    .click();
              }
              expect(writer).toBeGreaterThan(0);
            }
            if (i === 0 && round === 0)
              await expect(
                pageOf(group[0]).getByText("1 of 2 calling nonsense"),
              ).toBeVisible();
            // One kudos a round, given while guessing.
            if (at === 0) {
              await p.getByRole("button", { name: "Kudos" }).first().click();
              await expect(
                p.getByRole("button", { name: "Kudos", pressed: true }),
              ).toHaveCount(1);
            }
            await button(p, "Lock in my guesses").click();
          }),
        );
        for (const [n, writer] of group.entries()) {
          await expect
            .poll(async () => {
              const s = await stateOf(code);
              return s.phase === "review" && s.r.sentence === n;
            })
            .toBe(true);
          const review = await stateOf(code);
          const author = pageOf(writer);
          await expect(
            author.getByText(`Sentence ${n + 1} of ${group.length}`),
          ).toBeVisible();
          // The first review of the match plays out whole: the tally comes by itself, with what the writer made.
          if (round === 0 && at === 0 && n === 1) {
            await expect(
              author.locator("p", { hasText: /You \+\d+/ }),
            ).toBeVisible({ timeout: 30_000 });
            expect(await fits(author)).toBe(true);
          }
          await hurry(code, review.step, 300);
          await nextStep(code, review.step);
        }
      }
      if (round < 2) {
        await expect(heading(host, `After round ${round + 1}`)).toBeVisible();
        expect(await fits(host)).toBe(true);
        const board = await stateOf(code);
        await hurry(code, board.step, 300);
        await nextStep(code, board.step);
      }
    }

    // The end: who won, everyone's kudos, the sentences that fooled the most; only the host can play again.
    for (const p of pages) {
      await expect(heading(p, "Final scores")).toBeVisible();
      await expect(heading(p, / wins?$/)).toBeVisible();
      await expect(p.getByText(/\+ \d kudos/).first()).toBeVisible();
      expect(await fits(p)).toBe(true);
    }
    await expect(
      others[0].getByText("Waiting for the host to play again."),
    ).toBeVisible();
    const end = await stateOf(code);
    expect(end.players.reduce((sum, p) => sum + p.kudos, 0)).toBe(2 * 3);

    // Again, and nobody touches a thing: the pages' clocks end each step, and the server writes and guesses for everyone.
    await button(host, "Play again").click();
    await expect(heading(others[2], "Write your sentence")).toBeVisible();
    for (let steps = 0; ; steps++) {
      expect(steps).toBeLessThan(60);
      const now = await stateOf(code);
      if (now.phase === "end") break;
      await hurry(code, now.step, 200);
      await nextStep(code, now.step);
    }
    for (const p of pages)
      await expect(heading(p, "Final scores")).toBeVisible();
    const idle = await stateOf(code);
    expect(Object.values(idle.r.plays).every((play) => play.auto)).toBe(true);
    await button(host, "Back to the lobby").click();
    await expect(
      others[1].getByRole("list", { name: "Players" }),
    ).toBeVisible();
  },
);

// The human, 2026-12-26: "it looks a bit choppy the loading screen/menu area at least [...] just like biggest fan if ur
// logged in it should default to ur user name and say like @jasonex64 somewhere".
test(
  "the lobby shows a signed-in player's @username, and Planted's letters move without steps",
  { tag: "@visual" },
  async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await from(page);
    const phone = test.info().project.name === "phone";
    await page.goto("/");
    await signInAndPick(page, `qs${phone ? "p" : ""}`);
    const username = `qs${phone ? "p" : ""}${RUN}`;
    await page.goto("/live/planted");
    await expect(page.getByLabel("Your name")).toHaveValue(
      username.slice(0, LIVE_NAME_MAX_LENGTH),
    );

    // The eight characters stand in one row, or in two of four on a phone.
    const rows = await page
      .getByRole("main")
      .locator("li:has(image)")
      .evaluateAll((all) => new Set(all.map((li) => (li as HTMLElement).offsetTop)).size);
    expect(rows).toBe(phone ? 2 : 1);

    // How many places the title's first letter is drawn at in a second of its movement, read 60 times: a step holds it
    // still. More than 24 is the human's own number (docs/milestones/M48-visual-audit.md).
    const places = await heading(page, "Planted").evaluate((title) => {
      const [moving] = title.getAnimations({ subtree: true });
      const letter = (moving.effect as KeyframeEffect).target!;
      moving.pause();
      const seen = new Set<string>();
      for (let frame = 0; frame < 60; frame++) {
        moving.currentTime = (frame * 1000) / 60;
        seen.add(getComputedStyle(letter).transform);
      }
      moving.play();
      return seen.size;
    });
    expect(places).toBeGreaterThan(24);
    // Nor does anything else step, in any style sheet here: Planted's clock and staff move only in a match.
    const stepped = await page.evaluate(() => {
      const found: string[] = [];
      const read = (rules: CSSRuleList) => {
        for (const rule of rules) {
          if (
            rule instanceof CSSStyleRule &&
            /steps\(|step-/.test(rule.style.animationTimingFunction)
          )
            found.push(rule.selectorText);
          else if (rule instanceof CSSGroupingRule) read(rule.cssRules);
        }
      };
      for (const sheet of document.styleSheets) read(sheet.cssRules);
      return found;
    });
    expect(stepped).toEqual([]);

    await page.getByRole("button", { name: "Make a room" }).click();
    await expect(page).toHaveURL(/\/live\/planted\/[A-Z]{4}$/);
    codes.push(page.url().slice(-4));
    await expect(
      page
        .getByRole("list", { name: "Players" })
        .getByText(`@${username}`, { exact: true }),
    ).toBeVisible();
    expect(await fits(page)).toBe(true);
  },
);
