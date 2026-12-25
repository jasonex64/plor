"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";

// A flag on <body> while the component that sets it is shown, for the room the shell, the clock bar and the right
// column leave on the page (globals.css),
// and for a game in play, which hides the shell's bars (game: the play frame, src/app/play-frame.tsx;
// docs/milestones/M14-14c-8-plain-game-1.md). Next.js keeps a visited page hidden rather than unmounting it, and a hidden
// page's elements still match a body:has(…) rule, so the room stayed after leaving (M14 14b-2c-1, items 12 and 43);
// a hidden page's layout effects are cleaned up, so the flag goes with it (Next.js, "Preserving UI state": Global
// styles, The :has selector). Counted, so a page shown before the one it replaces is hidden doesn't lose the flag
// when the old one's cleanup runs.
export type BodyFlag = "shell" | "clock" | "column" | "game";
const counts = new Map<BodyFlag, number>();
const watchers = new Set<() => void>();
const changed = () => watchers.forEach((watcher) => watcher());

export function useBodyFlag(flag: BodyFlag, on: boolean) {
  useLayoutEffect(() => {
    if (!on) return;
    counts.set(flag, (counts.get(flag) ?? 0) + 1);
    document.body.setAttribute(`data-${flag}`, "");
    changed();
    return () => {
      const left = counts.get(flag)! - 1;
      counts.set(flag, left);
      if (left === 0) document.body.removeAttribute(`data-${flag}`);
      changed();
    };
  }, [flag, on]);
}

const watch = (watcher: () => void) => {
  watchers.add(watcher);
  return () => void watchers.delete(watcher);
};

// Whether the flag is set, for a part of the page that isn't styled by it: dabloons wait while a game is in play
// (src/app/dabloons.tsx).
export const useFlagged = (flag: BodyFlag): boolean => useSyncExternalStore(watch, () => (counts.get(flag) ?? 0) > 0, () => false);
