// A frame from the shop round a player's row on a board, and round their card on Me and their profile
// (docs/milestones/M34-dabloons.md, 34d). The row takes framed's class and data-frame and holds its FrameArt.
import type { FrameId } from "@/dabloons/frames";
import { ART } from "./frame-art";
import styles from "./frame.module.css";

// The props of a row or card, with the frame its player wears, or none.
export function framed(className: string, frame: FrameId | null) {
  return frame ? { className: `${className} ${styles.framed}`, "data-frame": frame } : { className };
}

export function FrameArt({ frame }: { frame: FrameId | null }) {
  return frame && ART[frame];
}
