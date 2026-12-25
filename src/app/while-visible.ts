import { useEffect } from "react";

// Runs at once, then every so often while the page can be seen, and when it can be again: a page in the background asks
// for nothing (docs/milestones/M33-33f-friends-in-live.md). run must keep its identity between renders.
export function useWhileVisible(run: () => void, everyMs: number, on = true): void {
  useEffect(() => {
    if (!on) return;
    run();
    const seen = () => {
      if (document.visibilityState === "visible") run();
    };
    const timer = setInterval(seen, everyMs);
    document.addEventListener("visibilitychange", seen);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [run, everyMs, on]);
}
