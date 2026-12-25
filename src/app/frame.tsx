"use client";

// A frame from the shop round a player's row on a board, and round their card on Me and their profile
// (docs/milestones/M34-dabloons.md, 34d and 34e). The row takes framed's class and data-frame and holds its FrameArt.
import { useEffect, useState } from "react";
import type { FrameId } from "@/dabloons/frames";
import styles from "./frame.module.css";

// A frame's drawing: its own style rules, and the pieces laid over its row. Each is a file of its own in frame-art/, so a
// page loads only the frames it shows.
type Art = { css: string; html: string };
const loaded = new Map<FrameId, Art>();

// The props of a row or card, with the frame its player wears, or none. f-<id> is the name the frame's own rules use.
export function framed(className: string, frame: FrameId | null) {
  return frame ? { className: `${className} ${styles.framed} f-${frame}`, "data-frame": frame } : { className };
}

export function FrameArt({ frame }: { frame: FrameId | null }) {
  const [, setCount] = useState(0);
  useEffect(() => {
    if (!frame || loaded.has(frame)) return;
    let shown = true;
    void import(`./frame-art/${frame}.json`).then((file: { default: Art }) => {
      loaded.set(frame, file.default);
      if (shown) setCount((n) => n + 1);
    });
    return () => void (shown = false);
  }, [frame]);
  const art = frame && loaded.get(frame);
  if (!art) return null;
  // The drawings are this repo's own files, not a player's words. React keeps one copy of a frame's rules in <head>.
  return (
    <>
      <style href={`frame-${frame}`} precedence="medium">
        {art.css}
      </style>
      <span className={styles.art} aria-hidden="true" dangerouslySetInnerHTML={{ __html: art.html }} />
    </>
  );
}
