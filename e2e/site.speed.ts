// How fast the site is (docs/milestones/M46-faster-site.md): `npm run speed` (playwright.speed.config.ts) builds the app, seeds a
// player with friends, framed rows and a full feed on the local stack, and writes the medians of LOADS runs of each measure to the
// JSON file SPEED_OUT names. With SPEED_PROFILE set to a folder, one more load of each page is recorded there as a .cpuprofile,
// which Chrome's Performance panel opens as a flame graph.
//
// A phone: Lighthouse's emulated one (docs/SOURCES.md, "Lighthouse throttling"), 150 ms a round trip, 1.6 Mbps down, a CPU four
// times slower. A computer: 40 ms, 10 Mbps, the CPU as it is.
//   load: from an address opened with an empty cache to the last loading skeleton gone (and the page's own card there).
//   tab: from the tap on a tab to that tab's page there with its last skeleton gone. A tab whose code is still on its way keeps the
//     old page up with no skeleton, so the page being there is timed too.
//   work: the main thread's time, in ms, for the load, a scroll down the page and back, and a second of nothing.
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test, type Browser, type BrowserContext, type CDPSession, type Page } from "@playwright/test";
import { Pool } from "pg";
import { FRAMES } from "../src/dabloons/frames";
import { fixtureId } from "../src/test/answer-fixture";
import { localStack } from "../scripts/slot.ts";
import { RUN, signInAndPick } from "./players";
import { removePuzzle, todayPuzzle, type TodayPuzzle } from "./puzzle";

const OUT = process.env.SPEED_OUT ?? "";
if (!OUT) throw new Error("Set SPEED_OUT to the JSON file the measurements go in (npm run speed).");
const PROFILE = process.env.SPEED_PROFILE;
// docs/milestones/M46-faster-site.md, Numbers: the loads of each page, and how long a tapped tab has to finish filling in.
const LOADS = 3;
const TAB_SETTLE_MS = 2000;

const DB = new Pool({ connectionString: localStack().databaseUrl, max: 1 });
// Rows for players who never signed in are written with the rules off, which needs the local superuser.
const ADMIN = new Pool({ connectionString: localStack().adminDatabaseUrl, max: 1 });

const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, latency: 150, kbps: 1600, cpu: 4 },
  computer: { viewport: { width: 1280, height: 720 }, latency: 40, kbps: 10_000, cpu: 1 },
} as const;
type Device = keyof typeof DEVICES;
const PAGES = ["/", "/friends", "/me", "/live", "/shop"];

let puzzle: TodayPuzzle;
const added: string[] = [];

test.beforeAll(async () => {
  puzzle = await todayPuzzle(DB);
  const today = puzzle.created;
  const days: [string, object][] = [
    ["substrings", { format: 1, game_id: "substrings", date: today, rounds: ["qk", "qm", "qnp", "qrs", "qtv", "qwx", "qyz"], bonus_letter: "j" }],
    ["letter-values", { format: 1, game_id: "letter-values", date: today, clue: "triangle", target: 16, given: { a: 2, n: 2, t: 2 } }],
  ];
  for (const [game, content] of days) {
    const { rowCount } = await ADMIN.query("insert into private.puzzle (game_id, puzzle_date, content) values ($1, $2::date, $3) on conflict do nothing", [game, today, content]);
    if (rowCount === 1) added.push(game);
  }
  const values = Object.fromEntries([..."abcdefghijklmnopqrstuvwxyz"].map((l) => [l, 2]));
  await ADMIN.query("insert into private.letter_values_key (puzzle_date, letter_values) values ($1::date, $2) on conflict do nothing", [today, values]);
});

test.afterAll(async () => {
  await DB.query("delete from auth.users where email like $1", [`${RUN}-%@example.test`]);
  await ADMIN.query("delete from private.puzzle where game_id = any($1) and puzzle_date = $2::date", [added, puzzle.created]);
  await removePuzzle(DB, puzzle);
  await DB.end();
  await ADMIN.end();
});

// Ten friends, each in a frame, with a fortnight of points; six have finished today's Offbeat, and forty comments fill the feed.
async function seed(viewer: string): Promise<void> {
  const client = await ADMIN.connect();
  const q = (sql: string, params: unknown[]) => client.query(sql, params);
  try {
    await client.query("begin");
    await client.query("set local session_replication_role = replica");
    const friends = Array.from({ length: 10 }, () => randomUUID());
    for (const [i, id] of friends.entries()) {
      await q("insert into auth.users (id, email) values ($1, $2)", [id, `${RUN}-friend${i}@example.test`]);
      await q("insert into private.profile (user_id, username, display_name, created_at, frame) values ($1, $2, $3, now() - interval '30 days', $4)", [id, `friend${i}${RUN}`, `Friend ${i}`, FRAMES[i * 11].id]);
      await q("insert into private.friendship (user_a, user_b) values (least($1::uuid, $2::uuid), greatest($1::uuid, $2::uuid))", [id, viewer]);
    }
    for (const [i, id] of [viewer, ...friends].entries()) {
      await q("insert into private.points_ledger (user_id, game_id, puzzle_date, points, bonus) select $1, 'offbeat', private.today() - n, 20 + (n * 7 + $2::int * 13) % 90, 0 from generate_series(1, 14) n", [id, i]);
      if (i === 0 || i > 6) continue;
      await q("insert into private.run (user_id, game_id, puzzle_date, started_at) values ($1, 'offbeat', private.today(), now() - interval '1 hour')", [id]);
      await q("insert into private.clock_answer (user_id, game_id, puzzle_date, question_idx, entry_id, tier, added_ms, points, created_at) values ($1, 'offbeat', private.today(), 0, $2, 'common', 3000, 10, now() - interval '50 minutes')", [id, fixtureId(0, "dog")]);
    }
    for (let n = 0; n < 40; n++) {
      await q("insert into private.comment (user_id, game_id, puzzle_date, body, created_at) values ($1, 'offbeat', private.today(), $2, now() - make_interval(mins => $3::int))", [friends[n % 6], `Comment ${n}: that last question was a hard one, I had nothing at all`, n + 1]);
    }
    await client.query("commit");
  } finally {
    client.release();
  }
}

type Watched = { __ready: number; __since: number; __shown: number };

// Notes on the page, from its first moment, when the last skeleton went; a page with nothing on it yet has not loaded.
const WATCH = () => {
  const w = window as unknown as Watched;
  w.__ready = 0;
  w.__since = 0;
  w.__shown = 0;
  let loading = true;
  let tab: string | null = null;
  const look = () => {
    const now = [...document.querySelectorAll("[data-loading]")].some((el) => el.checkVisibility()) || !document.querySelector("nav[aria-label=Main]");
    if (loading && !now) w.__ready = performance.now();
    loading = now;
    const here = document.querySelector("nav[aria-label=Main] a[aria-current=page]")?.getAttribute("href") ?? null;
    if (here !== tab) w.__shown = performance.now();
    tab = here;
  };
  // Looked at once a frame, so the watching adds little work of its own.
  let asked = false;
  new MutationObserver(() => {
    if (asked) return;
    asked = true;
    requestAnimationFrame(() => {
      asked = false;
      look();
    });
  }).observe(document, { childList: true, subtree: true, attributeFilter: ["aria-current"] });
};
const watched = (page: Page) => page.evaluate(() => (window as unknown as Watched).__ready);

async function slowed(page: Page, device: Device): Promise<CDPSession> {
  const { latency, kbps, cpu } = DEVICES[device];
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency, downloadThroughput: (kbps * 1000) / 8, uploadThroughput: (kbps * 1000) / 16 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  await cdp.send("Performance.enable");
  return cdp;
}

const busy = async (cdp: CDPSession) => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "TaskDuration")!.value * 1000;

// Until nothing has been asked for, or answered, for most of a second.
const quiet = (page: Page) => page.waitForLoadState("networkidle").then(() => page.waitForTimeout(300));

async function load(context: BrowserContext, device: Device, path: string, profileAs?: string) {
  const page = await context.newPage();
  await page.addInitScript(WATCH);
  const cdp = await slowed(page, device);
  await cdp.send("Network.clearBrowserCache");
  let requests = 0;
  let js = 0;
  const scripts = new Set<string>();
  cdp.on("Network.requestWillBeSent", (e) => {
    if (e.request.url.includes("/api/")) requests++;
    if (e.type === "Script") scripts.add(e.requestId);
  });
  cdp.on("Network.loadingFinished", (e) => {
    if (scripts.has(e.requestId)) js += e.encodedDataLength;
  });
  if (profileAs) {
    await cdp.send("Profiler.enable");
    await cdp.send("Profiler.start");
  }
  await page.goto(path);
  await quiet(page);
  if (profileAs) writeFileSync(join(PROFILE!, `${profileAs}.cpuprofile`), JSON.stringify((await cdp.send("Profiler.stop")).profile));
  const paint = await page.evaluate(() => performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0);
  const ready = await watched(page);
  const loadWork = await busy(cdp);
  // Down the page and back, a screen's fifth each frame.
  await page.evaluate(async () => {
    const step = innerHeight / 5;
    const frame = () => new Promise((r) => requestAnimationFrame(r));
    const go = async (y: number) => {
      scrollTo(0, y);
      await frame();
    };
    for (let y = 0; y < 3000; y += step) await go(y);
    for (let y = scrollY; y > 0; y -= step) await go(y);
  });
  const scrollWork = (await busy(cdp)) - loadWork;
  await page.waitForTimeout(500);
  const before = await busy(cdp);
  await page.waitForTimeout(1000);
  const idleWork = (await busy(cdp)) - before;
  await page.close();
  return { paint, ready, requests, jsKB: js / 1024, loadWork, scrollWork, idleWork };
}

// A tap on each tab in turn, from Today, on a page that has been round them all once.
async function tabs(context: BrowserContext, device: Device) {
  const page = await context.newPage();
  await page.addInitScript(WATCH);
  await slowed(page, device);
  await page.goto("/");
  await quiet(page);
  const nav = page.getByRole("navigation", { name: "Main" });
  const go = async (tab: string) => {
    await page.evaluate(() => {
      const w = window as unknown as Watched;
      w.__ready = 0;
      w.__shown = 0;
      document.addEventListener("click", () => (w.__since = performance.now()), { once: true, capture: true });
    });
    await nav.getByRole("link", { name: new RegExp(`^${tab}`) }).click();
    await nav.locator("a[aria-current=page]", { hasText: tab }).waitFor();
    // Not quiet(): a page that has once been idle counts as idle from then on, whatever it is asking for now.
    await page.waitForTimeout(TAB_SETTLE_MS);
    const { __ready, __since, __shown } = await page.evaluate(() => {
      const { __ready, __since, __shown } = window as unknown as Watched;
      return { __ready, __since, __shown };
    });
    return Math.max(__ready, __shown) - __since;
  };
  const times: Record<string, number[]> = {};
  const round = ["Friends", "Me", "Live", "Today"];
  for (let i = 0; i < 3; i++) for (const tab of round) (times[tab] ??= []).push(await go(tab));
  await page.close();
  return Object.fromEntries(Object.entries(times).map(([tab, t]) => [tab, { first: Math.round(t[0]), again: Math.round(median(t.slice(1))) }]));
}

const median = (numbers: number[]) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)];

async function measure(browser: Browser, device: Device, state: Awaited<ReturnType<BrowserContext["storageState"]>>) {
  const context = await browser.newContext({ viewport: DEVICES[device].viewport, storageState: state });
  const pages: Record<string, Record<string, number>> = {};
  // First, so the server's own first answers are not in the loads' times.
  const switches = await tabs(context, device);
  for (const path of PAGES) {
    const runs: Awaited<ReturnType<typeof load>>[] = [];
    for (let i = 0; i < LOADS; i++) runs.push(await load(context, device, path));
    pages[path] = Object.fromEntries((Object.keys(runs[0]) as (keyof (typeof runs)[0])[]).map((k) => [k, Math.round(median(runs.map((r) => r[k])))]));
    if (PROFILE) await load(context, device, path, `${device}${path === "/" ? "-today" : path.replace("/", "-")}`);
  }
  await context.close();
  return { pages, switches };
}

let state: Awaited<ReturnType<BrowserContext["storageState"]>>;
test.beforeAll(async ({ browser }) => {
  const signedIn = await browser.newContext({ viewport: DEVICES.phone.viewport });
  const page = await signedIn.newPage();
  await page.goto("/");
  await signInAndPick(page, "speed");
  const { rows } = await DB.query<{ id: string }>("select id from auth.users where email = $1", [`${RUN}-speed@example.test`]);
  await seed(rows[0].id);
  // The dabloons' pop-up is seen and closed before anything is timed.
  await page.goto("/");
  await quiet(page);
  await page.keyboard.press("Escape");
  await quiet(page);
  state = await signedIn.storageState();
  await signedIn.close();
  if (PROFILE) mkdirSync(PROFILE, { recursive: true });
});

// One test a device, so one can be run alone (`npm run speed -- -g phone`); each adds its half to the file.
for (const device of Object.keys(DEVICES) as Device[]) {
  test(`the site's speed on a ${device}`, async ({ browser }) => {
    const all = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
    all[device] = await measure(browser, device, state);
    writeFileSync(OUT, JSON.stringify(all, null, 2));
    console.log(JSON.stringify(all[device], null, 2));
  });
}
