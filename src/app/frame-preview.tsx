"use client";

// A frame tried on before it is bought (docs/milestones/M34-dabloons.md, 34g; the human, 2026-12-25: "clicking a frame should
// show examples of how it looks on a mock leaderboard and bio/other places where it can go"): a modal <dialog> (MDN <dialog>,
// SOURCES.md) with the two places a frame shows, a board and the card that heads a profile, both made up but for the name,
// under the frame's line of flavor text and, for a special frame, how it is got (34l). The collection opens it too.
import { useEffect, useId, useRef, useState } from "react";
import { FRAMES, type FrameId } from "@/dabloons/frames";
import { Avatar } from "./avatar";
import { CloseButton } from "./close-button";
import { useBackdropClose } from "./backdrop";
import { FrameArt, framed } from "./frame";
import styles from "./frame-preview.module.css";
import kit from "./kit.module.css";
import { FrameChip, HowToGet } from "./frame-chips";

// The made-up players a sample board has above and below the player's own row, and its points: the shop's sample row has
// 150 (docs/research/mocks/34d/index.html), the others 30 either side of it (docs/milestones/M34-dabloons.md, 34g, Numbers).
const SAMPLE_BOARD = [
  // docs/milestones/M34-dabloons.md, 34g, Numbers, for all three.
  { name: "Ana", points: 180 },
  { name: null, points: 150 },
  { name: "Kai", points: 120 },
];
const SAMPLE_BIO = "Your bio shows here.";

// frame: the one looked at, or none while the dialog is shut.
export function FramePreview({ frame, name, onClose }: { frame: FrameId | null; name: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  useEffect(() => {
    if (frame && !dialog.current!.open) dialog.current!.showModal();
  }, [frame]);
  const close = () => dialog.current!.close();
  // The last one looked at stays drawn while the dialog goes.
  const [last, setLast] = useState(frame);
  if (frame && frame !== last) setLast(frame);
  const shown = FRAMES.find((f) => f.id === last);
  return (
    <dialog ref={dialog} aria-labelledby={title} className={styles.dialog} onClose={onClose} {...useBackdropClose(close)}>
      {shown && (
        <>
          <div className={styles.top}>
            <h2 id={title} className={styles.title}>
              {shown.name}
            </h2>
            <FrameChip frame={shown.id} tier={shown.tier} />
            <CloseButton onClick={close} />
          </div>
          <p className={styles.flavor}>{shown.flavor}</p>
          <HowToGet frame={shown.id} />
          <div className={styles.stage}>
            <h3 className={styles.where}>On a leaderboard</h3>
            <ul className={`${kit.rows} ${styles.board}`} aria-label="Sample leaderboard">
              {SAMPLE_BOARD.map((row) => (
                <li key={row.points} {...framed(`${kit.row} ${kit.board}`, row.name ? null : shown.id)}>
                  <Avatar name={row.name ?? name} />
                  <span className={`${kit.grow} ${styles.name}`}>{row.name ?? name}</span>
                  <b>{row.points} points</b>
                  {!row.name && <FrameArt frame={shown.id} />}
                </li>
              ))}
            </ul>
            <h3 className={styles.where}>On your profile</h3>
            <div aria-label="Sample profile" role="group" {...framed(`${kit.card} ${styles.profile}`, shown.id)}>
              <Avatar name={name} large />
              <div className={styles.who}>
                <b className={styles.big}>{name}</b>
                <span className={kit.chip}>12 friends</span>
              </div>
              <p className={styles.bio}>{SAMPLE_BIO}</p>
              <FrameArt frame={shown.id} />
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
