// A reply that isn't the app's JSON (docs/milestones/M19-pre-beta-fixes.md, 19a; the 2026-11-11 audit's W8): a
// platform error page becomes the same ApiError a route's own 500 gives, not a SyntaxError.
import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError, lastRead } from "./api-client";

afterEach(() => vi.unstubAllGlobals());

describe("api", () => {
  it("turns a failed reply that isn't JSON into the internal ApiError", async () => {
    vi.stubGlobal("fetch", async () => new Response("<html>Bad Gateway</html>", { status: 502, headers: { "content-type": "text/html" } }));
    const error = await api("/api/x", { method: "GET" }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ code: "internal", status: 502 });
  });

  it("still carries a route's own error code", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ ok: false, error: "bad_request" }, { status: 400 }));
    expect(await api("/api/x", { method: "GET" }).catch((e) => e)).toMatchObject({ code: "bad_request", status: 400 });
  });
});

// docs/milestones/M46-faster-site.md
describe("reads", () => {
  const answers = () => {
    let n = 0;
    const fetch = vi.fn(async () => Response.json({ n: ++n }));
    vi.stubGlobal("fetch", fetch);
    return fetch;
  };
  const later = () => new Promise((r) => setTimeout(r, 0));

  it("shares one request between reads of an address started together, and asks again after", async () => {
    const fetch = answers();
    expect(await Promise.all([api("/api/together", { method: "GET" }), api("/api/together", { method: "GET" })])).toEqual([{ n: 1 }, { n: 1 }]);
    await later();
    expect(await api("/api/together", { method: "GET" })).toEqual({ n: 2 });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it("keeps an address's last answer until the player sends anything", async () => {
    answers();
    expect(lastRead("/api/kept")).toBeNull();
    await api("/api/kept", { method: "GET" });
    expect(lastRead("/api/kept")).toEqual({ n: 1 });
    await api("/api/send", { method: "POST" });
    expect(lastRead("/api/kept")).toBeNull();
  });

  it("doesn't keep an answer asked for before or during a send, which may be older than what was sent", async () => {
    let answer!: (r: Response) => void;
    let sent!: (r: Response) => void;
    vi.stubGlobal("fetch", (path: string) => new Promise<Response>((r) => (path === "/api/send" ? (sent = r) : (answer = r))));
    const before = api("/api/older", { method: "GET" });
    const send = api("/api/send", { method: "POST" });
    answer(Response.json({ n: 1 }));
    await before;
    expect(lastRead("/api/older")).toBeNull();
    await later();
    const during = api("/api/older", { method: "GET" });
    answer(Response.json({ n: 2 }));
    await during;
    sent(Response.json({}));
    await send;
    expect(lastRead("/api/older")).toBeNull();
  });

  it("forgets every answer when the day ends, as the server's time to the reset says", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", async (path: string) => Response.json(path === "/api/day" ? { run: { msToReset: 5000 } } : { n: 1 }));
    await api("/api/day", { method: "GET" });
    // A send forgets the answers, not when the day ends.
    await api("/api/send", { method: "POST" });
    await api("/api/board-of-the-day", { method: "GET" });
    vi.advanceTimersByTime(4999);
    expect(lastRead("/api/board-of-the-day")).toEqual({ n: 1 });
    vi.advanceTimersByTime(1);
    expect(lastRead("/api/board-of-the-day")).toBeNull();
    vi.useRealTimers();
  });

  it("doesn't keep a failed read", async () => {
    vi.stubGlobal("fetch", async () => Response.json({ error: "internal" }, { status: 500 }));
    await api("/api/failed", { method: "GET" }).catch(() => {});
    expect(lastRead("/api/failed")).toBeNull();
  });

  it("takes the answer asked for before the page's code came, once", async () => {
    const fetch = answers();
    vi.stubGlobal("window", { plorEarly: new Map([["/api/early", Promise.resolve(Response.json({ n: "early" }))]]) });
    expect(await api("/api/early", { method: "GET" })).toEqual({ n: "early" });
    await later();
    expect(await api("/api/early", { method: "GET" })).toEqual({ n: 1 });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
