"use client";

// Posting a comment (docs/milestones/M26-post-box.md; inbox #269, the human, 2026-11-17: "there should be a button that
// says post, and when you click it, the screen kind of fades out, and then a separate like thing shows up"): the card
// has a flat Post button where its comment box was, and the button opens the writing box, a modal <dialog> in the middle
// of the dimmed page (MDN <dialog>, SOURCES.md), so the page behind is inert and focus comes back to the button when it
// closes. The card keeps the text and decides whether a post is taken; the box is closed by its ×, Escape or a tap on the
// dimmed page, each keeping the text (answer 4), and by a post that was taken (answer 7).
import { useId, useLayoutEffect, useRef, type FormEvent, type ReactNode } from "react";
import { COMMENT_MAX_LENGTH } from "@/config/tunables";
import { useBackdropClose } from "./backdrop";
import kit from "./kit.module.css";
import styles from "./post-box.module.css";

// Characters as the database counts them (char_length): by code point, so an emoji is one (14b-6b dropped maxLength
// for counting it as two). Trimmed, as the comment is sent.
export const characters = (text: string) => Array.from(text.trim()).length;

// The count under the box, from 20 left (docs/milestones/M14-14b-20-comments-and-undo.md, answer 9); past the limit, how many too many, in
// the danger colour. A status, so screen readers hear it without leaving the box (WCAG 2.2, 4.1.3).
export function Count({ text, max }: { text: string; max: number }) {
  const left = max - characters(text);
  return (
    <p role="status" className={left < 0 ? `${styles.count} ${styles.over}` : styles.count}>
      {left <= 20 && (left >= 0 ? `${left} left` : `${-left} too many`)}
    </p>
  );
}

// label: whom the comment goes to, the box's heading and its text box's name. onPost: the card's own post, which says
// whether it took the text. children: the Game switch, where the player may post to more than one game.
export function PostBox({
  label,
  draft,
  onDraft,
  refused,
  onPost,
  children,
}: {
  label: string;
  draft: string;
  onDraft: (text: string) => void;
  refused: string | null;
  onPost: () => boolean;
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const text = useRef<HTMLTextAreaElement>(null);
  const title = useId();
  const close = () => dialog.current?.close();
  const backdrop = useBackdropClose(close);
  // A page the player left is kept hidden with its state (next.config.ts, cacheComponents), so the box is closed as its
  // page is hidden: a modal box left open there would be on top of the page shown instead.
  useLayoutEffect(() => {
    const box = dialog.current;
    return () => box?.close();
  }, []);
  function open() {
    dialog.current!.showModal();
    text.current!.focus();
  }
  function post(event: FormEvent) {
    event.preventDefault();
    if (onPost()) close();
  }
  return (
    <>
      <p className={styles.open}>
        <button type="button" onClick={open}>
          Post
        </button>
      </p>
      <dialog ref={dialog} aria-labelledby={title} className={styles.dialog} {...backdrop}>
        <form onSubmit={post} className={styles.box}>
          <div className={styles.top}>
            <h2 id={title} className={styles.title}>
              {label}
            </h2>
            <button type="button" className={kit.close} aria-label="Close" onClick={close}>
              ×
            </button>
          </div>
          {children}
          <textarea
            ref={text}
            aria-labelledby={title}
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            // Enter is a new line; with Ctrl, or Cmd on a Mac, it posts (answer 8).
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !(e.ctrlKey || e.metaKey)) return;
              e.preventDefault();
              e.currentTarget.form!.requestSubmit();
            }}
          />
          <Count text={draft} max={COMMENT_MAX_LENGTH} />
          {refused && <p role="alert">{refused}</p>}
          {/* The box's one main action; the card's Post is flat (answer 5). */}
          <button type="submit" className={kit.primary}>
            Post
          </button>
        </form>
      </dialog>
    </>
  );
}
