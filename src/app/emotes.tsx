import { REACTIONS } from "@/config/tunables";
import type { Emoji } from "@/reactions/reactions";
import type { ReactNode } from "react";
import styles from "./emotes.module.css";

// The five reactions as Plor's own marker doodles, the same on every device, in place of the device's emoji (the human,
// 2026-12-25: "let's have a redo on what the default emotes are. They look a little bit ugly", and of four drawn sets,
// "Let's do Doodle for now."). Claude's drawings, on a 48 by 48 grid. The outside line is the text's colour, so it shows
// on every theme; the colour under it, a little off the lines, and the faces keep theirs, as drawn art does (DECISIONS.md:
// Styling). The emoji is still what is stored, sent and read aloud: it is there as hidden text beside its drawing.
const INK = "#33211a";
const ROUND = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

// A line of the pen: the text's colour unless given one.
function Pen({ d, w = "2.3", c = "currentColor" }: { d: string; w?: string; c?: string }) {
  return <path d={d} stroke={c} strokeWidth={w} {...ROUND} />;
}

// The round face two of them share: its colour, and the ring that overshoots where the pen came back round.
function Face({ colour }: { colour: string }) {
  return (
    <>
      <path d="M27 7.5C38 8 46 16 45 27C44 38 36 46 25 45C14 45 7 37 7.5 26C8 15 16 7 27 7.5Z" fill={colour} />
      <Pen d="M25 5C36 4 44 13 43.5 24.5C43 36 34 44 23.5 43.5C12 43 4 34.5 4.5 23.5C5 12.5 13 5 26.5 6.5" />
    </>
  );
}

const DOODLES: Record<Emoji, ReactNode> = {
  "👍": (
    <>
      <path d="M17 24C22 20 24 14 25 9C27 5 33 6 33 12L31 20H42C46 21 46 26 43 27.5C45 30 44 33 42 34C43 37 42 40 39 41C39 44 37 45 34 45H20L17 42Z" fill="#7fc4ff" />
      <Pen d="M14.5 23C19 19.5 21.5 14 22 8C22.5 3.5 30.5 4 30.5 10.5C30.5 13.5 29.5 16.5 28.5 19C32 18.6 36 18.3 39 18.7C43.5 19.5 43.5 25 40.5 25.6C44 27 43 32 40 32.3C42 34.5 40.5 38.5 37.5 38.5C38.5 41.5 36.5 43.5 33.5 43.3C28 43.8 22 43.8 14.5 40.5" />
      <Pen d="M34 25.7L40 25.5M33.5 32.2L39.5 32.3M33 38.3L37.5 38.5" w="1.8" />
      <Pen d="M4 21.5C7.5 20.7 11 21 14.2 21.5C14.8 28 14.7 35 14 42.5C10.5 43 7 43 4.2 42.3C3.7 35 3.6 28 5 20.5" />
    </>
  ),
  "😂": (
    <>
      <Face colour="#ffd84d" />
      <Pen d="M11 16L17.5 19.5L11.5 22.5M37 15.5L30.5 19.5L37 22.5" w="2.6" c={INK} />
      <path d="M12 26C20 28 29 27.5 36.5 25.5C37 34 31 39.5 24 39.3C17 39 12 34 12 26Z" fill={INK} />
      <Pen d="M18 36C21 33 27 33 30 36" w="2.8" c="#ff7b7b" />
      <Pen d="M2.5 31C1 34 2 36.5 4 36.5M46 30C47.5 33 46 35.5 44.5 35.5" w="2" />
    </>
  ),
  "😮": (
    <>
      <path d="M26 12C35 12 41 18 41 27C41 37 35 45 25 45C15 45 10 38 10 28C10 18 17 12 26 12Z" fill="#ffab5e" />
      <Pen d="M25 11C34 10.5 39.5 17 39.5 26C39.5 36 33 43.5 24 43.5C14 43.5 8.5 36 8.5 26.5C8.5 17 15 10.5 26.5 12" />
      <Pen d="M24 2.5V7M11 5L13.5 9M37 5L34.5 9M3 14L6.5 16M45 14L41.5 16" w="2.4" />
      <circle cx="17" cy="22.5" r="4" fill="#ffffff" />
      <circle cx="31" cy="22" r="4.6" fill="#ffffff" />
      <Pen d="M17 18.3C20 18.3 21.3 20.5 21 22.8C20.5 26 17 27 14.7 25.5C12.5 24 12.5 19.5 17.5 18.3M31 17.3C34.5 17.3 36 20 35.5 22.8C35 26 31 27.5 28.5 25.5C26 23.5 26.5 18 31.5 17.3" w="1.9" c={INK} />
      <circle cx="17.3" cy="22.5" r="1.4" fill={INK} />
      <circle cx="30.8" cy="22.3" r="1.4" fill={INK} />
      <Pen d="M24 30C27.5 30 29 33 28.5 36C28 39.5 25.5 40.5 23.5 40.3C20.5 40 19.3 37 19.8 34C20.2 31.5 22 30 25 30.3" w="2.4" c={INK} />
    </>
  ),
  "😢": (
    <>
      <Face colour="#8cc8ff" />
      <Pen d="M11 18L17.5 15.5M37 18L30.5 15.5" w="2.4" c={INK} />
      <Pen d="M12 23.5C14 26 17 26 18.5 23.5M29.5 23.5C31 26 34.5 26 36 23.5M16.5 37C18.5 31.5 28.5 31 31.5 37" w="2.6" c={INK} />
      <path d="M34 28C37 33 39.5 36 39.3 39.5C39 43.5 30 43.5 29.7 39.5C29.5 36 32 33 34 28Z" fill="#2f7de0" />
    </>
  ),
  "❤️": (
    <>
      <path d="M25 44C12 35 6 28 6 19C6 12 11 8 17 8C21 8 24 11 26 14C28 10 31 8 36 8C42 8 47 13 46 20C45 28 39 36 25 44Z" fill="#ff6b7a" />
      <Pen d="M10 21L18 12M10.5 28L27 13.5M15 33L37 11.5M20 37.5L43 16.5M26 40L43 24.5" w="2.2" c="#ffb3ba" />
      <Pen d="M23.5 13C21.5 7.5 17 5 12.5 6C6 7.5 3 13 4 19C5.5 28 14 35.5 23.5 42.5C33 36 42.5 27.5 43.5 18.5C44 11 39 6 33.5 6C28.5 6 25 9 23 14.5" />
    </>
  ),
};

// One reaction, drawn. As big as its place's --emote says.
export function Emote({ emoji }: { emoji: Emoji }) {
  return (
    <>
      <span className="sr-only">{emoji}</span>
      <svg data-emote={emoji} aria-hidden="true" viewBox="0 0 48 48" className={styles.emote}>
        {DOODLES[emoji]}
      </svg>
    </>
  );
}

// The app's own words, with a reaction at their start drawn: the toast's "😂 added" (reactions.tsx, reactionText).
export function EmoteText({ text }: { text: string }) {
  const emoji = REACTIONS.find((e) => text.startsWith(e));
  if (!emoji) return text;
  return (
    <>
      <Emote emoji={emoji} />
      {text.slice(emoji.length)}
    </>
  );
}
