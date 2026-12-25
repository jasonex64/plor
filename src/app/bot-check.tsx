"use client";

// Cloudflare's bot check, the one way a page runs it: guest play's Start (docs/milestones/M18-guest-play.md, Design, "The
// bot check"; answers 8 and 16) and a signed-out person making or joining a live room (docs/milestones/M33-33b-rooms.md,
// "How a player without an account is let in", 2). Cloudflare's explicit rendering ("Explicit rendering gives you programmatic
// control over when and where the widget appears.", developers.cloudflare.com/turnstile/get-started/client-side-rendering/):
// the script is loaded with render=explicit, and `execution: "execute"` means "The challenge runs after calling the
// `turnstile.execute()` function separately" and `appearance: "interaction-only"` that "The widget becomes visible only when
// visitor interaction is required" (.../widget-configurations/), so nothing is fetched on page load and a box shows only when
// Cloudflare wants one. The script is loaded here with next/script, "Layout Scripts": it loads only when a page that draws
// the widget is opened (node_modules/next/dist/docs/01-app/02-guides/scripts.md); onReady runs "after the script's load event
// ... and then after every subsequent component re-mount" and onError "when a script fails to load"
// (docs/01-app/03-api-reference/02-components/script.md).
import Script from "next/script";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { ApiError } from "@/lib/api-client";
import { BOT_CHECK_LOAD_MS } from "@/config/tunables";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  execute: (widgetId: string) => void;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};
const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Pending = { resolve: (token: string) => void; reject: (error: ApiError) => void };

// botCheck: runs the check and resolves with its token, or rejects with captcha_failed or captcha_unavailable. widget: the
// script and the place Cloudflare draws its box, which the page renders once, where the check is wanted; a page that
// doesn't render it loads nothing from Cloudflare.
export function useBotCheck(siteKey: string): { botCheck: () => Promise<string>; widget: ReactNode } {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const pending = useRef<Pending | null>(null);
  // The script's own failure to load is shown as the check being unavailable, when the check is next asked for.
  const failed = useRef(false);
  // Checks asked for before the script has loaded, waiting for it to load or fail (docs/milestones/M21-faster-e2e.md,
  // answers 12 to 14).
  const waiting = useRef<(() => void)[]>([]);
  const loadedOrFailed = useCallback(() => {
    const starts = waiting.current;
    waiting.current = [];
    for (const start of starts) start();
  }, []);

  // Each attempt uses a fresh token: the widget is reset as each attempt ends, pass or fail.
  const settle = useCallback((end: (p: Pending) => void) => {
    const attempt = pending.current;
    if (!attempt) return;
    pending.current = null;
    turnstile()!.reset(widget.current!);
    end(attempt);
  }, []);

  const ready = useCallback(() => {
    if (widget.current !== null || !container.current) return;
    widget.current = turnstile()!.render(container.current, {
      sitekey: siteKey,
      execution: "execute",
      appearance: "interaction-only",
      callback: (token: string) => settle((p) => p.resolve(token)),
      "error-callback": () => settle((p) => p.reject(new ApiError("captcha_failed", 0))),
      "timeout-callback": () => settle((p) => p.reject(new ApiError("captcha_failed", 0))),
    });
    loadedOrFailed();
  }, [siteKey, settle, loadedOrFailed]);

  // A page left and come back to is kept hidden in between (cacheComponents): its widget is removed as it hides, and
  // next/script runs onReady only the first time, so the widget is drawn again here (docs/milestones/M33-33b-rooms.md, Review).
  useEffect(() => {
    if (turnstile()) ready();
    return () => {
      if (widget.current !== null) turnstile()?.remove(widget.current);
      widget.current = null;
    };
  }, [ready]);

  const botCheck = useCallback(
    () =>
      new Promise<string>((resolve, reject) => {
        const check = () => {
          if (widget.current === null || failed.current) return reject(new ApiError("captcha_unavailable", 0));
          pending.current = { resolve, reject };
          turnstile()!.execute(widget.current);
        };
        if (widget.current !== null || failed.current) return check();
        // Asked for before the script has loaded: the check runs once it has, or says it's unavailable once it fails or
        // BOT_CHECK_LOAD_MS has passed, whichever comes first.
        const start = () => {
          clearTimeout(timer);
          check();
        };
        const timer = setTimeout(() => {
          waiting.current = waiting.current.filter((s) => s !== start);
          check();
        }, BOT_CHECK_LOAD_MS);
        waiting.current.push(start);
      }),
    [],
  );

  return {
    botCheck,
    widget: (
      <>
        <Script src={SCRIPT} strategy="afterInteractive" onReady={ready} onError={() => {
            failed.current = true;
            loadedOrFailed();
          }}
        />
        {/* Cloudflare draws its box here only when it needs the visitor (appearance: interaction-only). */}
        <div ref={container} />
      </>
    ),
  };
}
