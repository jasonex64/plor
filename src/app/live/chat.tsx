"use client";

// The room's chat (docs/research/mocks/33a/favorites-scribble.html, "Chat: a drawer over the page"; docs/milestones/
// M33-33b-rooms.md, "What a player can do"): a sheet up from the foot of a phone, a panel down the side of a wide window.
// Opening it puts the cursor in the message field; Escape or its cross closes it and puts focus back on the button that
// opened it. What a player typed only ever goes in as text.
import { useEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { LIVE_CHAT_MAX_LENGTH } from "@/config/tunables";
import type { LiveDrawings, LiveMessage } from "@/live/state";
import { Icon, Outline, Portrait } from "./crayon";
import { INK } from "./crayon-lines";
import { Field } from "./parts";
import styles from "./live.module.css";

export function Chat({
  open,
  chat,
  drawings,
  opener,
  onClose,
  onSay,
}: {
  open: boolean;
  chat: LiveMessage[];
  drawings: LiveDrawings;
  // The button that opens the drawer, where focus goes back to.
  opener: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  // Resolves to whether the message was sent, so a refused one stays in the field.
  onSay: (text: string) => Promise<boolean>;
}) {
  const [text, setText] = useState("");
  const list = useRef<HTMLOListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const count = chat.length;
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  // The newest line is the one in view, when the drawer opens and as each line comes.
  useEffect(() => {
    if (open && list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [open, count]);
  const close = () => {
    onClose();
    opener.current?.focus();
  };
  const send = async (event: FormEvent) => {
    event.preventDefault();
    const line = text.trim();
    if (line && (await onSay(line))) setText((now) => (now === text ? "" : now));
  };
  return (
    <aside
      className={`${styles.chat} ${open ? styles.open : ""}`}
      aria-label="Chat"
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <div className={styles.chathead}>
        <h2 className={styles.rough}>
          <Outline shape="line" sw={3} /* docs/research/mocks/33a/favorites-scribble.html, .chathead */ />
          Chat
        </h2>
        <button type="button" className={styles.iconbtn} aria-label="Close chat" onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <ol className={styles.msgs} ref={list} tabIndex={0} aria-label="Messages">
        {chat.map((message) => (
          <li key={message.id} className={styles.msg}>
            <Portrait player={message.playerId} colour={message.colour} drawing={drawings[message.playerId]?.drawing} still />
            <p>
              <b>{message.name}</b>
              <span>{message.text}</span>
            </p>
          </li>
        ))}
      </ol>
      <form className={styles.chatform} onSubmit={(event) => void send(event)}>
        <Field ref={input} value={text} maxLength={LIVE_CHAT_MAX_LENGTH} placeholder="Say something" aria-label="Message" onChange={(event) => setText(event.target.value)} />
        <button type="submit" className={`${styles.send} ${styles.rough}`} aria-label="Send">
          <Outline fill={INK} />
          <Icon name="send" />
        </button>
      </form>
    </aside>
  );
}
