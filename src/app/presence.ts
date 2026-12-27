// A part that opens and closes with a motion (docs/milestones/M48-visual-audit.md, answer 1): React takes a closed part off the
// page at once, so it is kept while its closing motion runs. The part is given data-closing and its CSS the motion for it; with
// no motion to wait for, as under reduced motion, it goes at once.
import { useLayoutEffect, useState, type RefObject } from "react";

// Once every motion the element has under way is over, whether it ended or was cut short (MDN Animation.finished, which is
// refused for one that was cancelled).
export const settled = (element: Element): Promise<unknown> => Promise.allSettled(element.getAnimations().map((a) => a.finished));

// Whether the part is on the page: while it is open, and until its closing motion ends.
export function usePresence(open: boolean, part: RefObject<Element | null>): boolean {
  const [gone, setGone] = useState(!open);
  if (open && gone) setGone(false);
  useLayoutEffect(() => {
    if (open || gone) return;
    let still = true;
    const leave = () => still && setGone(true);
    if (part.current) void settled(part.current).then(leave);
    else queueMicrotask(leave);
    return () => {
      still = false;
    };
  }, [open, gone, part]);
  // A page the player left is hidden with its state kept (next.config.ts, cacheComponents): what was closing is gone when they
  // come back, not closing again in front of them.
  useLayoutEffect(() => () => setGone(true), []);
  return open || !gone;
}
