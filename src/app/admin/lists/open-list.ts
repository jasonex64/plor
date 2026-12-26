"use client";

// One list opened in place of the page that offers it, the Lists page or a day on the Puzzles page (docs/milestones/M43-faster-admin.md).
// It is a step in the browser's history, so Back, or a phone's swipe, closes the list and doesn't leave the page, whose drafts are held
// by the page alone; and the page comes back scrolled to where it was.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

export function useOpenList(): { open: string | null; show: (category: string) => void; close: () => void } {
  const [open, setOpen] = useState<string | null>(null);
  // Where the page was when the list opened; null until one has.
  const from = useRef<number | null>(null);
  // Back is asked for once a list: a second press before it happens would leave the page.
  const closing = useRef(false);

  useLayoutEffect(() => {
    if (from.current !== null) window.scrollTo(0, open === null ? from.current : 0);
  }, [open]);

  useEffect(() => {
    if (open === null) return;
    const back = () => setOpen(null);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [open]);

  const show = useCallback((category: string) => {
    from.current = window.scrollY;
    closing.current = false;
    window.history.pushState(null, "");
    setOpen(category);
  }, []);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    window.history.back();
  }, []);
  return { open, show, close };
}
