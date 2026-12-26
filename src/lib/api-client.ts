// The browser's one way to call the API: it sends the protocol version and turns error responses into
// thrown ApiErrors (DECISIONS.md: Error handling; docs/milestones/M00-data-design.md §2).
import { takeEarly } from "@/lib/early";
import { PROTOCOL_VERSION } from "@/lib/protocol";
import { STATUS } from "@/lib/status";

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    // Each problem a route listed with the error, e.g. the content rules a puzzle broke (M06).
    readonly problems: string[] = [],
  ) {
    super(code);
  }
}

// Reads of one address started in the same moment, as parts of a page do when it shows (the clock bar and the game cards both read
// the day's run): they share one request (docs/milestones/M46-faster-site.md). A read started any later asks again.
const starting = new Map<string, Promise<unknown>>();

// Each address's last answer, for a page opened again (docs/milestones/M46-faster-site.md). Next.js keeps the last three pages with
// what they show (node_modules/next/dist/docs/01-app/02-guides/preserving-ui-state.md); with more tabs than that, a page it let go shows this in place of
// a skeleton while it reads again. Anything the player sends may change any answer, so a send forgets them all, before and after,
// and an answer asked for before then is not kept. So does the day's end, as the server measured it: every section that shows a day
// starts again from the new one (M11 H6), with nothing of yesterday's.
const answers = new Map<string, unknown>();
let forgotten = 0;
let dayEnds = Infinity;
function forgetAnswers(): void {
  forgotten++;
  answers.clear();
}

// The earliest said, as an answer slow to come puts the same midnight later. Noted from every answer, kept or not.
function noteDayEnd(answer: unknown): void {
  const { msToReset, run } = answer as { msToReset?: number; run?: { msToReset?: number } | null };
  dayEnds = Math.min(dayEnds, Date.now() + (msToReset ?? run?.msToReset ?? Infinity));
}

export function lastRead<T>(path: string): T | null {
  if (Date.now() >= dayEnds) {
    forgetAnswers();
    dayEnds = Infinity;
  }
  return (answers.get(path) as T | undefined) ?? null;
}

// keepalive: the request outlives the page, for an action sent as the player leaves it (M14 14b-6b, P1).
type Init = { method: "GET" | "POST"; body?: unknown; keepalive?: boolean };
export function api<T>(path: string, init: Init): Promise<T> {
  if (init.method === "POST") {
    forgetAnswers();
    return send<T>(path, init).finally(forgetAnswers);
  }
  const started = starting.get(path);
  if (started) return started as Promise<T>;
  const asked = forgotten;
  const read = send<T>(path, init)
    .then((answer) => {
      noteDayEnd(answer);
      if (asked === forgotten) answers.set(path, answer);
      return answer;
    })
    .finally(() => starting.delete(path));
  starting.set(path, read);
  setTimeout(() => starting.delete(path), 0);
  return read;
}

async function send<T>(path: string, init: Init): Promise<T> {
  const response = await ((init.method === "GET" && takeEarly(path)) || fetch(path, {
    method: init.method,
    keepalive: init.keepalive,
    headers: { "x-protocol": String(PROTOCOL_VERSION), "content-type": "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  }));
  // A failed reply that isn't JSON is the platform's error page, not a route's: the same error a route's own 500
  // gives (M19 19a; src/lib/http.ts, "internal").
  if (!response.ok && !response.headers.get("content-type")?.includes("application/json")) throw new ApiError("internal", response.status);
  const json = await response.json();
  if (response.ok) return json as T;
  if (response.status === STATUS.conflict && json.error === "client_outdated") {
    // A newer server is live: reload loudly instead of talking to it with an old client (§2).
    window.alert("Plor was updated. The page will reload.");
    window.location.reload();
  }
  throw new ApiError(String(json.error), response.status, Array.isArray(json.problems) ? json.problems.map(String) : []);
}
