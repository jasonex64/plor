"use client";

// The drawing pad (docs/research/mocks/33a/favorites-scribble.html, "the drawing pad"; docs/milestones/M33-33b-rooms.md,
// "A drawing is lines"): the player draws their picture in their crayon, with Undo, Clear and Done. The ink is whole
// numbers from 0 to 100 as it is drawn, and the pad stops taking ink at the strokes and points a drawing may have
// (src/app/live/rooms.ts), so what Done sends is what the server accepts.
import { useRef, useState, type PointerEvent } from "react";
import type { Drawing } from "@/live/state";
import { Outline, PadInk } from "./crayon";
import { SHEET } from "./crayon-lines";
import { Btn, Modal } from "./parts";
import { extendStroke, inkLeft, padPoint, startStroke } from "./rooms";
import styles from "./live.module.css";

// drawing: the player's picture now, which the pad starts from. onDone: the picture to save, only when it has changed.
export function Pad({ drawing, colour, onDone, onClose }: { drawing: Drawing; colour: number | null; onDone: (drawing: Drawing) => void; onClose: () => void }) {
  const [ink, setInk] = useState(drawing);
  const drawingNow = useRef(false);
  const at = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return padPoint((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!inkLeft(ink)) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingNow.current = true;
    setInk(startStroke(ink, at(event)));
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!drawingNow.current) return;
    const to = at(event);
    setInk((was) => extendStroke(was, to));
  };
  const up = () => {
    drawingNow.current = false;
  };
  return (
    <Modal label="Draw your picture" onClose={onClose}>
      <h2 className={styles.title}>Draw yourself</h2>
          <div className={`${styles.pad} ${styles.rough}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
            <Outline fill={SHEET} sw={4} still /* docs/research/mocks/33a/favorites-scribble.html, #pad */ />
            <PadInk drawing={ink} colour={colour} />
          </div>
          <p className={styles.note} role="status">
            {inkLeft(ink) ? "" : "That's all the crayon."}
          </p>
          <div className={styles.row3}>
            <Btn disabled={ink.length === 0} onClick={() => setInk(ink.slice(0, -1))}>
              Undo
            </Btn>
            <Btn disabled={ink.length === 0} onClick={() => setInk([])}>
              Clear
            </Btn>
            <Btn main type="submit" autoFocus onClick={() => ink !== drawing && onDone(ink)}>
              Done
            </Btn>
          </div>
    </Modal>
  );
}
