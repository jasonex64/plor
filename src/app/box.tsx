"use client";

// A box over the dimmed page, open for as long as it is drawn: a group's name, a new group, inviting to one
// (docs/milestones/M42-menus-and-group-page.md). The writing box's look and ways to close (post-box.tsx): its ×, Escape or a
// tap on the dimmed page. Focus goes back to what opened it. first: where the focus starts, if not on the ×.
import { useId, useLayoutEffect, useRef, type ReactNode, type RefObject } from "react";
import { useBackdropClose } from "./backdrop";
import { CloseButton } from "./close-button";
import styles from "./post-box.module.css";
import { settled } from "./presence";

export function Box({ title, onClose, first, children }: { title: string; onClose: () => void; first?: RefObject<HTMLElement | null>; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  // Every way to close it closes the dialog itself; the page takes it away once it has gone (presence.ts).
  const close = () => dialog.current!.close();
  const backdrop = useBackdropClose(close);
  useLayoutEffect(() => {
    const box = dialog.current!;
    box.showModal();
    first?.current?.focus();
    // Closed as its page is hidden too, as the writing box is; the close event then tells the page.
    return () => box.close();
  }, [first]);
  return (
    <dialog ref={dialog} aria-labelledby={heading} className={styles.dialog} onClose={({ currentTarget: box }) => !box.open && void settled(box).then(onClose)} {...backdrop}>
      <div className={styles.box}>
        <div className={styles.top}>
          <h2 id={heading} className={styles.title}>
            {title}
          </h2>
          <CloseButton onClick={close} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
