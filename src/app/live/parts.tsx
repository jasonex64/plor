"use client";

// The live pages' small pieces, each in the mock's crayon (docs/research/mocks/33a/favorites-scribble.html, .btn, .field
// and .modal; docs/milestones/M33-33b-rooms.md).
import { useEffect, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { INK, SHEET } from "./crayon-lines";
import { Outline } from "./crayon";
import styles from "./live.module.css";
import { settled } from "../presence";

// A button in a crayon outline: paper white, or the main one in solid ink.
export function Btn({ main = false, small = false, className = "", children, ...rest }: { main?: boolean; small?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...rest} className={`${styles.btn} ${styles.rough} ${main ? styles.pri : ""} ${small ? styles.small : ""} ${className}`}>
      <Outline fill={main ? INK : SHEET} />
      {children}
    </button>
  );
}

// A field to type in, in a crayon outline. The page never corrects or completes a name, a code or a chat line.
export function Field({ className = "", ref, ...rest }: { ref?: Ref<HTMLInputElement> } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <span className={`${styles.field} ${styles.rough} ${className}`}>
      <Outline fill={SHEET} />
      <input ref={ref} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} {...rest} />
    </span>
  );
}

// A dialog over the whole sheet, the browser's own <dialog> opened as a modal: focus goes into it and stays there, Escape
// closes it, and focus goes back to what opened it ("showModal()",
// https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog). Its buttons are in a form with
// method="dialog", so a submit button closes it too ("a <form> ... with the attribute method=dialog", the same page).
// onClose runs once it has closed, however that was, and the page then takes it away.
export function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    // Not twice: React's development remount runs this again on a dialog that is open already.
    if (!dialog.current!.open) dialog.current!.showModal();
  }, []);
  return (
    <dialog ref={dialog} className={styles.modal} aria-label={label} onClose={(e) => void settled(e.currentTarget).then(onClose)}>
      <form method="dialog" className={styles.padsheet}>
        {children}
      </form>
    </dialog>
  );
}
