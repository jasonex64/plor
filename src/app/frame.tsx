"use client";

// A frame from the shop round a player's row on a board, and round their card on Me and their profile
// (docs/milestones/M34-dabloons.md, 34d and 34e). The row takes framed's class and data-frame and holds its FrameArt.
import { useEffect, useSyncExternalStore } from "react";
import type { FrameId } from "@/dabloons/frames";
import styles from "./frame.module.css";

// A frame's drawing: its own style rules, the pieces laid over its row, and what those name (a texture, a cut-out, a
// shade). Each is a file of its own in frame-art/, so a page loads only the frames it shows.
type Art = { css: string; html: string; defs: string };
const loaded = new Map<FrameId, Art>();
const loading = new Set<FrameId>();
const waiting = new Set<() => void>();
function subscribe(redraw: () => void) {
  waiting.add(redraw);
  return () => void waiting.delete(redraw);
}

// What a drawing names goes on the page once for its frame, outside every page: a name is looked up from the top of the
// document, and a copy inside a page left by a link, kept but hidden, would give the visible rows nothing
// (docs/milestones/M34-dabloons.md, Review, 34e).
function load(frame: FrameId) {
  if (loading.has(frame)) return;
  loading.add(frame);
  void import(`./frame-art/${frame}.json`).then((file: { default: Art }) => {
    if (file.default.defs) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("class", styles.defs);
      // The drawings are this repo's own files, not a player's words.
      svg.innerHTML = file.default.defs;
      document.body.append(svg);
    }
    loaded.set(frame, file.default);
    for (const redraw of waiting) redraw();
  });
}

// The props of a row or card, with the frame its player wears, or none. f-<id> is the name the frame's own rules use.
export function framed(className: string, frame: FrameId | null) {
  return frame ? { className: `${className} ${styles.framed} f-${frame}`, "data-frame": frame } : { className };
}

export function FrameArt({ frame }: { frame: FrameId | null }) {
  const art = useSyncExternalStore(subscribe, () => (frame ? loaded.get(frame) : undefined), () => undefined);
  useEffect(() => {
    if (frame) load(frame);
  }, [frame]);
  if (!art) return null;
  // React keeps one copy of a frame's rules in <head>.
  return (
    <>
      <style href={`frame-${frame}`} precedence="medium">
        {art.css}
      </style>
      <span className={styles.art} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art.html }} />
    </>
  );
}
