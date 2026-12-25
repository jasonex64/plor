// The art of the shop's frames (docs/milestones/M34-dabloons.md, 34d), as the frames mock draws it (docs/research/mocks/34d/):
// what each frame lays over and round a row, placed from the row's edges so it fits any width. Drawn art keeps its own colours
// in every theme (DECISIONS.md, Styling). The rest of a frame, its fill, edges and motion, is frame.module.css.
import type { ReactNode } from "react";
import type { FrameId } from "@/dabloons/frames";
import styles from "./frame.module.css";

export const ART: Record<FrameId, ReactNode> = {
  ticket: null,
  tape: (
    <>
<span className={`${styles.dec} ${styles.tp}`} style={{ top: "-8px", left: "18px", transform: "rotate(-7deg)" }} />
<span className={`${styles.dec} ${styles.tp}`} style={{ top: "-8px", right: "22px", transform: "rotate(5deg)" }} />
    </>
  ),
  circuit: (
    <>
<svg className={styles.dec} style={{ right: "-22px", top: "6px" }} width="24" height="44" viewBox="0 0 24 44" aria-hidden="true">
<path d="M0 10H9L14 5H19M0 22H17M0 34H8L13 39H18" fill="none" stroke="var(--circ)" strokeWidth="2"/>
<g fill="var(--circ)">
<circle className={styles.blink} cx="20" cy="5" r="2.4"/>
<circle cx="19" cy="22" r="2.4"/>
<circle className={`${styles.blink} ${styles.b2}`} cx="19" cy="39" r="2.4"/></g></svg>
<svg className={styles.dec} style={{ left: "-22px", top: "6px", transform: "scaleX(-1)" }} width="24" height="44" viewBox="0 0 24 44" aria-hidden="true">
<path d="M0 10H9L14 5H19M0 22H17M0 34H8L13 39H18" fill="none" stroke="var(--circ)" strokeWidth="2"/>
<g fill="var(--circ)">
<circle className={styles.blink} cx="20" cy="5" r="2.4"/>
<circle cx="19" cy="22" r="2.4"/>
<circle className={`${styles.blink} ${styles.b2}`} cx="19" cy="39" r="2.4"/></g></svg>
    </>
  ),
  neon: (
    <>
<span className={`${styles.dec} ${styles.tube}`} />
    </>
  ),
  vines: (
    <>
<span className={`${styles.dec} ${styles.ring} ${styles.bark}`} />
<svg className={`${styles.dec} ${styles.lift}`} style={{ top: "-32px", left: "-22px" }} width="136" height="80" viewBox="0 0 136 80" aria-hidden="true">
<path d="M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30" fill="none" stroke="#14431f" strokeWidth="6.0" strokeLinecap="round"/>
<path d="M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30" fill="none" stroke="#3c9148" strokeWidth="4.4" strokeLinecap="round"/>
<path d="M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30" fill="none" stroke="#9fe08a" strokeWidth="1.3" strokeLinecap="round" opacity=".8" transform="translate(-.7 -.9)"/>
<path d="M62 27C62 10 80 6 84 15C87 22 79 26 76 20" fill="none" stroke="#2c7a3a" strokeWidth="1.8" strokeLinecap="round"/>
<g transform="translate(15 56) rotate(-158)">
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0C15.1 6.4 5.9 7.6 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L21 0M5.2 0L8.6 -3.3M5.2 0L8.6 3.3M9.5 0L12.8 -4.2M9.5 0L12.8 4.2M13.7 0L17 -3.3M13.7 0L17 3.3" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4.2 -3.4C8.4 -5.3 12.6 -4.7 15.8 -2.6" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(20 72) rotate(-25)">
<path d="M0 0C4.2 -5.4 10.8 -4.6 15 0C10.8 4.6 4.2 5.4 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.2 -5.4 10.8 -4.6 15 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L15 0M3.8 0L6.2 -2.4M3.8 0L6.2 2.4M6.8 0L9.2 -3M6.8 0L9.2 3M9.8 0L12.2 -2.4M9.8 0L12.2 2.4" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3 -2.4C6 -3.8 9 -3.3 11.2 -1.9" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(24 30) rotate(-118)">
<path d="M0 0C5.6 -7.2 14.4 -6.1 20 0C14.4 6.1 5.6 7.2 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.6 -7.2 14.4 -6.1 20 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L20 0M5 0L8.2 -3.2M5 0L8.2 3.2M9 0L12.2 -4M9 0L12.2 4M13 0L16.2 -3.2M13 0L16.2 3.2" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4 -3.2C8 -5 12 -4.5 15 -2.5" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(40 24) rotate(-52)">
<path d="M0 0C6.4 -8.3 16.6 -7 23 0C16.6 7 6.4 8.3 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C6.4 -8.3 16.6 -7 23 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L23 0M5.8 0L9.4 -3.6M5.8 0L9.4 3.6M10.3 0L14 -4.6M10.3 0L14 4.6M15 0L18.6 -3.6M15 0L18.6 3.6" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4.6 -3.7C9.2 -5.8 13.8 -5.1 17.2 -2.9" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(56 29) rotate(48)">
<path d="M0 0C5.3 -6.8 13.7 -5.8 19 0C13.7 5.8 5.3 6.8 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.3 -6.8 13.7 -5.8 19 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L19 0M4.8 0L7.8 -3M4.8 0L7.8 3M8.6 0L11.6 -3.8M8.6 0L11.6 3.8M12.3 0L15.4 -3M12.3 0L15.4 3" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.8 -3.1C7.6 -4.8 11.4 -4.2 14.2 -2.4" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(86 27) rotate(-42)">
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0C15.1 6.4 5.9 7.6 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L21 0M5.2 0L8.6 -3.3M5.2 0L8.6 3.3M9.5 0L12.8 -4.2M9.5 0L12.8 4.2M13.7 0L17 -3.3M13.7 0L17 3.3" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4.2 -3.4C8.4 -5.3 12.6 -4.7 15.8 -2.6" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(104 22) rotate(38)">
<path d="M0 0C4.8 -6.1 12.2 -5.2 17 0C12.2 5.2 4.8 6.1 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.8 -6.1 12.2 -5.2 17 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L17 0M4.2 0L7 -2.7M4.2 0L7 2.7M7.7 0L10.4 -3.4M7.7 0L10.4 3.4M11.1 0L13.8 -2.7M11.1 0L13.8 2.7" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.4 -2.8C6.8 -4.3 10.2 -3.8 12.8 -2.1" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(124 25) rotate(-20)">
<path d="M0 0C4.5 -5.8 11.5 -4.9 16 0C11.5 4.9 4.5 5.8 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.5 -5.8 11.5 -4.9 16 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L16 0M4 0L6.6 -2.5M4 0L6.6 2.5M7.2 0L9.8 -3.2M7.2 0L9.8 3.2M10.4 0L13 -2.5M10.4 0L13 2.5" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.2 -2.6C6.4 -4 9.6 -3.6 12 -2" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<circle cx="51.9" cy="12" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="49.2" cy="15.7" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="44.8" cy="14.3" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="44.8" cy="9.7" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="49.2" cy="8.3" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="48" cy="12" r="2.4" fill="#ffd84d" stroke="#b9860b" strokeWidth=".6"/>
<circle cx="115.2" cy="10" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="113" cy="13.1" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="109.4" cy="11.9" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="109.4" cy="8.1" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="113" cy="6.9" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="112" cy="10" r="2" fill="#ffd84d" stroke="#b9860b" strokeWidth=".6"/>
<circle cx="96" cy="12" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="95" cy="11" r=".9" fill="#ffd0d0"/>
<circle cx="101" cy="7" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="100" cy="6" r=".9" fill="#ffd0d0"/>
<circle cx="91" cy="6" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="90" cy="5" r=".9" fill="#ffd0d0"/></svg>
<svg className={`${styles.dec} ${styles.lift}`} style={{ bottom: "-32px", right: "-22px", transform: "rotate(180deg)" }} width="136" height="80" viewBox="0 0 136 80" aria-hidden="true">
<path d="M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30" fill="none" stroke="#14431f" strokeWidth="6.0" strokeLinecap="round"/>
<path d="M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30" fill="none" stroke="#3c9148" strokeWidth="4.4" strokeLinecap="round"/>
<path d="M24 78C12 60 10 40 22 30C40 16 72 34 96 24C110 18 122 22 132 30" fill="none" stroke="#9fe08a" strokeWidth="1.3" strokeLinecap="round" opacity=".8" transform="translate(-.7 -.9)"/>
<path d="M62 27C62 10 80 6 84 15C87 22 79 26 76 20" fill="none" stroke="#2c7a3a" strokeWidth="1.8" strokeLinecap="round"/>
<g transform="translate(15 56) rotate(-158)">
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0C15.1 6.4 5.9 7.6 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L21 0M5.2 0L8.6 -3.3M5.2 0L8.6 3.3M9.5 0L12.8 -4.2M9.5 0L12.8 4.2M13.7 0L17 -3.3M13.7 0L17 3.3" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4.2 -3.4C8.4 -5.3 12.6 -4.7 15.8 -2.6" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(20 72) rotate(-25)">
<path d="M0 0C4.2 -5.4 10.8 -4.6 15 0C10.8 4.6 4.2 5.4 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.2 -5.4 10.8 -4.6 15 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L15 0M3.8 0L6.2 -2.4M3.8 0L6.2 2.4M6.8 0L9.2 -3M6.8 0L9.2 3M9.8 0L12.2 -2.4M9.8 0L12.2 2.4" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3 -2.4C6 -3.8 9 -3.3 11.2 -1.9" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(24 30) rotate(-118)">
<path d="M0 0C5.6 -7.2 14.4 -6.1 20 0C14.4 6.1 5.6 7.2 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.6 -7.2 14.4 -6.1 20 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L20 0M5 0L8.2 -3.2M5 0L8.2 3.2M9 0L12.2 -4M9 0L12.2 4M13 0L16.2 -3.2M13 0L16.2 3.2" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4 -3.2C8 -5 12 -4.5 15 -2.5" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(40 24) rotate(-52)">
<path d="M0 0C6.4 -8.3 16.6 -7 23 0C16.6 7 6.4 8.3 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C6.4 -8.3 16.6 -7 23 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L23 0M5.8 0L9.4 -3.6M5.8 0L9.4 3.6M10.3 0L14 -4.6M10.3 0L14 4.6M15 0L18.6 -3.6M15 0L18.6 3.6" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4.6 -3.7C9.2 -5.8 13.8 -5.1 17.2 -2.9" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(56 29) rotate(48)">
<path d="M0 0C5.3 -6.8 13.7 -5.8 19 0C13.7 5.8 5.3 6.8 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.3 -6.8 13.7 -5.8 19 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L19 0M4.8 0L7.8 -3M4.8 0L7.8 3M8.6 0L11.6 -3.8M8.6 0L11.6 3.8M12.3 0L15.4 -3M12.3 0L15.4 3" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.8 -3.1C7.6 -4.8 11.4 -4.2 14.2 -2.4" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(86 27) rotate(-42)">
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0C15.1 6.4 5.9 7.6 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5.9 -7.6 15.1 -6.4 21 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L21 0M5.2 0L8.6 -3.3M5.2 0L8.6 3.3M9.5 0L12.8 -4.2M9.5 0L12.8 4.2M13.7 0L17 -3.3M13.7 0L17 3.3" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M4.2 -3.4C8.4 -5.3 12.6 -4.7 15.8 -2.6" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(104 22) rotate(38)">
<path d="M0 0C4.8 -6.1 12.2 -5.2 17 0C12.2 5.2 4.8 6.1 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.8 -6.1 12.2 -5.2 17 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L17 0M4.2 0L7 -2.7M4.2 0L7 2.7M7.7 0L10.4 -3.4M7.7 0L10.4 3.4M11.1 0L13.8 -2.7M11.1 0L13.8 2.7" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.4 -2.8C6.8 -4.3 10.2 -3.8 12.8 -2.1" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(124 25) rotate(-20)">
<path d="M0 0C4.5 -5.8 11.5 -4.9 16 0C11.5 4.9 4.5 5.8 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.5 -5.8 11.5 -4.9 16 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L16 0M4 0L6.6 -2.5M4 0L6.6 2.5M7.2 0L9.8 -3.2M7.2 0L9.8 3.2M10.4 0L13 -2.5M10.4 0L13 2.5" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.2 -2.6C6.4 -4 9.6 -3.6 12 -2" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<circle cx="51.9" cy="12" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="49.2" cy="15.7" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="44.8" cy="14.3" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="44.8" cy="9.7" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="49.2" cy="8.3" r="3.4" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="48" cy="12" r="2.4" fill="#ffd84d" stroke="#b9860b" strokeWidth=".6"/>
<circle cx="115.2" cy="10" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="113" cy="13.1" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="109.4" cy="11.9" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="109.4" cy="8.1" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="113" cy="6.9" r="2.8" fill="#fff3f8" stroke="#d48ab0" strokeWidth=".7"/>
<circle cx="112" cy="10" r="2" fill="#ffd84d" stroke="#b9860b" strokeWidth=".6"/>
<circle cx="96" cy="12" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="95" cy="11" r=".9" fill="#ffd0d0"/>
<circle cx="101" cy="7" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="100" cy="6" r=".9" fill="#ffd0d0"/>
<circle cx="91" cy="6" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="90" cy="5" r=".9" fill="#ffd0d0"/></svg>
<svg className={`${styles.dec} ${styles.lift}`} style={{ bottom: "-22px", left: "34px", transform: "scaleY(-1)" }} width="88" height="30" viewBox="0 0 88 30" aria-hidden="true">
<path d="M4 26C22 14 40 26 58 20C70 16 78 20 84 26" fill="none" stroke="#14431f" strokeWidth="5.2" strokeLinecap="round"/>
<path d="M4 26C22 14 40 26 58 20C70 16 78 20 84 26" fill="none" stroke="#3c9148" strokeWidth="3.6" strokeLinecap="round"/>
<path d="M4 26C22 14 40 26 58 20C70 16 78 20 84 26" fill="none" stroke="#9fe08a" strokeWidth="1.1" strokeLinecap="round" opacity=".8" transform="translate(-.7 -.9)"/>
<g transform="translate(18 20) rotate(-60)">
<path d="M0 0C4.8 -6.1 12.2 -5.2 17 0C12.2 5.2 4.8 6.1 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.8 -6.1 12.2 -5.2 17 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L17 0M4.2 0L7 -2.7M4.2 0L7 2.7M7.7 0L10.4 -3.4M7.7 0L10.4 3.4M11.1 0L13.8 -2.7M11.1 0L13.8 2.7" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.4 -2.8C6.8 -4.3 10.2 -3.8 12.8 -2.1" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(36 23) rotate(52)">
<path d="M0 0C4.5 -5.8 11.5 -4.9 16 0C11.5 4.9 4.5 5.8 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C4.5 -5.8 11.5 -4.9 16 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L16 0M4 0L6.6 -2.5M4 0L6.6 2.5M7.2 0L9.8 -3.2M7.2 0L9.8 3.2M10.4 0L13 -2.5M10.4 0L13 2.5" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.2 -2.6C6.4 -4 9.6 -3.6 12 -2" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(56 20) rotate(-48)">
<path d="M0 0C5 -6.5 13 -5.5 18 0C13 5.5 5 6.5 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C5 -6.5 13 -5.5 18 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L18 0M4.5 0L7.4 -2.9M4.5 0L7.4 2.9M8.1 0L11 -3.6M8.1 0L11 3.6M11.7 0L14.6 -2.9M11.7 0L14.6 2.9" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M3.6 -2.9C7.2 -4.5 10.8 -4 13.5 -2.3" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<g transform="translate(74 22) rotate(30)">
<path d="M0 0C3.9 -5 10.1 -4.3 14 0C10.1 4.3 3.9 5 0 0Z" fill="url(#shade-leafd)" stroke="#14431f" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0C3.9 -5 10.1 -4.3 14 0L0 0Z" fill="url(#shade-leaf)"/>
<path d="M0 0L14 0M3.5 0L5.7 -2.2M3.5 0L5.7 2.2M6.3 0L8.5 -2.8M6.3 0L8.5 2.8M9.1 0L11.3 -2.2M9.1 0L11.3 2.2" fill="none" stroke="#14431f" strokeWidth=".6" strokeLinecap="round" opacity=".75"/>
<path d="M2.8 -2.3C5.6 -3.5 8.4 -3.1 10.5 -1.8" fill="none" stroke="#d9ffc4" strokeWidth=".8" strokeLinecap="round" opacity=".7"/></g>
<circle cx="49.2" cy="10" r="2.8" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="47" cy="13.1" r="2.8" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="43.4" cy="11.9" r="2.8" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="43.4" cy="8.1" r="2.8" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="47" cy="6.9" r="2.8" fill="#f6a6c9" stroke="#c2568c" strokeWidth=".7"/>
<circle cx="46" cy="10" r="2" fill="#ffd84d" stroke="#b9860b" strokeWidth=".6"/>
<circle cx="68" cy="9" r="3" fill="#d43a4a" stroke="#7d1420" strokeWidth=".7"/>
<circle cx="67" cy="8" r=".9" fill="#ffd0d0"/></svg>
    </>
  ),
  frost: (
    <>
<span className={`${styles.dec} ${styles.rime}`} />
<span className={`${styles.dec} ${styles.ring} ${styles.ice}`} />
<svg className={`${styles.dec} ${styles.lift}`} style={{ left: "14px", bottom: "-32px" }} width="90" height="31" viewBox="0 0 90 31" aria-hidden="true">
<path d="M0 0L10 0Q6 5.4 5 12Q4 5.4 0 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M3 1.5L4.4 7.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M9 0L23 0Q17.4 10.8 16 24Q14.6 10.8 9 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M13.2 1.5L15.2 14.4" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M22 0L31 0Q27.4 4.5 26.5 10Q25.6 4.5 22 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M24.7 1.5L26 6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M30 0L45 0Q39 13.5 37.5 30Q36 13.5 30 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M34.5 1.5L36.6 18" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M44 0L55 0Q50.6 7.7 49.5 17Q48.4 7.7 44 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M47.3 1.5L48.8 10.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M54 0L63 0Q59.4 4 58.5 9Q57.6 4 54 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M56.7 1.5L58 5.4" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M62 0L75 0Q69.8 9.5 68.5 21Q67.2 9.5 62 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M65.9 1.5L67.7 12.6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M74 0L84 0Q80 5.4 79 12Q78 5.4 74 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M77 1.5L78.4 7.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/></svg>
<svg className={`${styles.dec} ${styles.lift}`} style={{ right: "40px", bottom: "-29px" }} width="66" height="28" viewBox="0 0 66 28" aria-hidden="true">
<path d="M0 0L9 0Q5.4 4 4.5 9Q3.6 4 0 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M2.7 1.5L4 5.4" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M8 0L20 0Q15.2 8.1 14 18Q12.8 8.1 8 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M11.6 1.5L13.3 10.8" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M19 0L34 0Q28 12.2 26.5 27Q25 12.2 19 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M23.5 1.5L25.6 16.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M33 0L43 0Q39 5.4 38 12Q37 5.4 33 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M36 1.5L37.4 7.2" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M42 0L55 0Q49.8 9.5 48.5 21Q47.2 9.5 42 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M45.9 1.5L47.7 12.6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/>
<path d="M54 0L63 0Q59.4 4.5 58.5 10Q57.6 4.5 54 0Z" fill="url(#shade-ice)" stroke="#3f97d3" strokeWidth=".8" strokeLinejoin="round"/>
<path d="M56.7 1.5L58 6" stroke="#fff" strokeWidth="1.1" strokeLinecap="round" opacity=".9"/></svg>
<svg className={styles.dec} style={{ top: "-17px", left: "36px" }} width="58" height="16" viewBox="0 0 58 16" aria-hidden="true">
<path d="M2 15C0 8 8 3 15 7C19 0 33 -1 38 6C45 2 56 5 57 15Z" fill="#ffffff" stroke="#8cc7ee" strokeWidth="1"/>
<path d="M6 13C16 10 30 12 52 12" fill="none" stroke="#b9defa" strokeWidth="2" strokeLinecap="round"/></svg>
<svg className={styles.dec} style={{ top: "-16px", right: "70px", transform: "scaleX(-1) scale(.8)" }} width="58" height="16" viewBox="0 0 58 16" aria-hidden="true">
<path d="M2 15C0 8 8 3 15 7C19 0 33 -1 38 6C45 2 56 5 57 15Z" fill="#ffffff" stroke="#8cc7ee" strokeWidth="1"/>
<path d="M6 13C16 10 30 12 52 12" fill="none" stroke="#b9defa" strokeWidth="2" strokeLinecap="round"/></svg>
<svg className={`${styles.dec} ${styles.lift}`} style={{ top: "-30px", right: "-20px" }} width="56" height="44" viewBox="0 0 56 44" aria-hidden="true">
<g transform="translate(20 34) rotate(-118)">
<path d="M0 0L9 -6L30 0L9 6Z" fill="#a9dbfa" stroke="#2f86c4" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0L9 -6L30 0Z" fill="#eef9ff"/>
<path d="M9 -6L10.8 0L30 0Z" fill="#cdeaff"/>
<path d="M9 6L10.8 0L30 0Z" fill="#6fb7e8"/></g>
<g transform="translate(22 34) rotate(-78)">
<path d="M0 0L10.8 -7L36 0L10.8 7Z" fill="#a9dbfa" stroke="#2f86c4" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0L10.8 -7L36 0Z" fill="#eef9ff"/>
<path d="M10.8 -7L13 0L36 0Z" fill="#cdeaff"/>
<path d="M10.8 7L13 0L36 0Z" fill="#6fb7e8"/></g>
<g transform="translate(24 34) rotate(-40)">
<path d="M0 0L8.4 -6L28 0L8.4 6Z" fill="#a9dbfa" stroke="#2f86c4" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0L8.4 -6L28 0Z" fill="#eef9ff"/>
<path d="M8.4 -6L10.1 0L28 0Z" fill="#cdeaff"/>
<path d="M8.4 6L10.1 0L28 0Z" fill="#6fb7e8"/></g>
<g transform="translate(21 35) rotate(-155)">
<path d="M0 0L5.4 -4.5L18 0L5.4 4.5Z" fill="#a9dbfa" stroke="#2f86c4" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0L5.4 -4.5L18 0Z" fill="#eef9ff"/>
<path d="M5.4 -4.5L6.5 0L18 0Z" fill="#cdeaff"/>
<path d="M5.4 4.5L6.5 0L18 0Z" fill="#6fb7e8"/></g>
<g transform="translate(25 35) rotate(-8)">
<path d="M0 0L5.1 -4.5L17 0L5.1 4.5Z" fill="#a9dbfa" stroke="#2f86c4" strokeWidth=".9" strokeLinejoin="round"/>
<path d="M0 0L5.1 -4.5L17 0Z" fill="#eef9ff"/>
<path d="M5.1 -4.5L6.1 0L17 0Z" fill="#cdeaff"/>
<path d="M5.1 4.5L6.1 0L17 0Z" fill="#6fb7e8"/></g></svg>
<svg className={styles.dec} style={{ top: "-8px", left: "-10px" }} width="150" height="70" viewBox="0 0 150 70" aria-hidden="true">
<path className={styles.tw} d="M8 7Q8 12 13 12Q8 12 8 17Q8 12 3 12Q8 12 8 7Z" fill="#fff" stroke="#6fb7e8" strokeWidth=".6"/>
<path className={`${styles.tw} ${styles.t2}`} d="M120 2.5Q120 6 123.5 6Q120 6 120 9.5Q120 6 116.5 6Q120 6 120 2.5Z" fill="#fff" stroke="#6fb7e8" strokeWidth=".6"/>
<path className={`${styles.tw} ${styles.t3}`} d="M26 57Q26 60 29 60Q26 60 26 63Q26 60 23 60Q26 60 26 57Z" fill="#fff" stroke="#6fb7e8" strokeWidth=".6"/></svg>
    </>
  ),
  molten: (
    <>
<span className={`${styles.dec} ${styles.lava}`} />
<span className={`${styles.dec} ${styles.ring} ${styles.rock}`} />
<svg className={styles.dec} style={{ top: "-30px", left: "24px" }} width="160" height="32" viewBox="0 0 160 32" aria-hidden="true">
<circle className={styles.em} cx="8" cy="26" r="3" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e1}`} cx="30" cy="14" r="2.2" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e2}`} cx="52" cy="24" r="3.4" fill="url(#shade-ember)"/>
<circle className={styles.em} cx="80" cy="10" r="2" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e1}`} cx="104" cy="22" r="2.8" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e2}`} cx="130" cy="16" r="2.2" fill="url(#shade-ember)"/>
<circle className={styles.em} cx="150" cy="27" r="3" fill="url(#shade-ember)"/></svg>
<svg className={styles.dec} style={{ top: "-30px", right: "30px", transform: "scaleX(-1)" }} width="160" height="32" viewBox="0 0 160 32" aria-hidden="true">
<circle className={styles.em} cx="8" cy="26" r="3" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e1}`} cx="30" cy="14" r="2.2" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e2}`} cx="52" cy="24" r="3.4" fill="url(#shade-ember)"/>
<circle className={styles.em} cx="80" cy="10" r="2" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e1}`} cx="104" cy="22" r="2.8" fill="url(#shade-ember)"/>
<circle className={`${styles.em} ${styles.e2}`} cx="130" cy="16" r="2.2" fill="url(#shade-ember)"/>
<circle className={styles.em} cx="150" cy="27" r="3" fill="url(#shade-ember)"/></svg>
    </>
  ),
  gilded: (
    <>
<span className={`${styles.dec} ${styles.ring} ${styles.gold}`} />
<span className={`${styles.dec} ${styles.shine}`}>
<i /></span>
<svg className={`${styles.dec} ${styles.metal}`} style={{ left: "-27px", top: "1px" }} width="30" height="54" viewBox="0 0 30 54" aria-hidden="true">
<path d="M27 52C9 42 6 16 21 2" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round"/>
<g fill="var(--gold)">
<ellipse cx="20" cy="45" rx="7" ry="3.2" transform="rotate(-8 20 45)"/>
<ellipse cx="11" cy="37" rx="7" ry="3.2" transform="rotate(28 11 37)"/>
<ellipse cx="6" cy="27" rx="7" ry="3.2" transform="rotate(62 6 27)"/>
<ellipse cx="7" cy="16" rx="7" ry="3.2" transform="rotate(98 7 16)"/>
<ellipse cx="13" cy="7" rx="6.5" ry="3" transform="rotate(128 13 7)"/></g></svg>
<svg className={`${styles.dec} ${styles.metal}`} style={{ right: "-27px", top: "1px" }} width="30" height="54" viewBox="0 0 30 54" aria-hidden="true">
<g transform="translate(30 0) scale(-1 1)">
<path d="M27 52C9 42 6 16 21 2" fill="none" stroke="var(--gold)" strokeWidth="2" strokeLinecap="round"/>
<g fill="var(--gold)">
<ellipse cx="20" cy="45" rx="7" ry="3.2" transform="rotate(-8 20 45)"/>
<ellipse cx="11" cy="37" rx="7" ry="3.2" transform="rotate(28 11 37)"/>
<ellipse cx="6" cy="27" rx="7" ry="3.2" transform="rotate(62 6 27)"/>
<ellipse cx="7" cy="16" rx="7" ry="3.2" transform="rotate(98 7 16)"/>
<ellipse cx="13" cy="7" rx="6.5" ry="3" transform="rotate(128 13 7)"/></g></g></svg>
<svg className={styles.dec} style={{ top: "-13px", left: "calc(50% - 11px)" }} width="22" height="20" viewBox="0 0 22 20" aria-hidden="true">
<path d="M11 1L21 9L11 19L1 9Z" fill="var(--gold)" stroke="var(--surface)" strokeWidth="2" strokeLinejoin="round"/>
<path d="M11 5L16 9L11 14L6 9Z" fill="#fff6c9"/></svg>
    </>
  ),
};

// The textures and shades the art draws with, once a page (src/app/shell.tsx), where every frame finds them by name.
export function FrameDefs() {
  return (
<svg width="0" height="0" className={styles.defs} aria-hidden="true">
<defs>
<filter id="frame-ice" x="-10%" y="-60%" width="120%" height="220%" colorInterpolationFilters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="4" result="n"/>
<feDisplacementMap in="SourceGraphic" in2="n" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feGaussianBlur in="d" stdDeviation="1.1" result="b"/>
<feSpecularLighting in="b" surfaceScale="5" specularConstant="1.25" specularExponent="18" lightingColor="#ffffff" result="s">
<feDistantLight azimuth="235" elevation="48"/></feSpecularLighting>
<feComposite in="s" in2="d" operator="in" result="s2"/>
<feComposite in="d" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".9" k4="0"/></filter>
<filter id="frame-bark" x="-10%" y="-60%" width="120%" height="220%" colorInterpolationFilters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="9" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".03 .55" numOctaves="3" seed="2" result="n"/>
<feDiffuseLighting in="n" surfaceScale="3.2" diffuseConstant="1.15" lightingColor="#ffffff" result="l">
<feDistantLight azimuth="240" elevation="58"/></feDiffuseLighting>
<feComposite in="l" in2="d" operator="arithmetic" k1="1.15" k2="0" k3="0" k4="0" result="t"/>
<feGaussianBlur in="d" stdDeviation="1.3" result="b"/>
<feSpecularLighting in="b" surfaceScale="4" specularConstant=".7" specularExponent="14" lightingColor="#ffe9c4" result="s">
<feDistantLight azimuth="235" elevation="45"/></feSpecularLighting>
<feComposite in="s" in2="d" operator="in" result="s2"/>
<feComposite in="t" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".6" k4="0"/></filter>
<filter id="frame-rock" x="-10%" y="-60%" width="120%" height="220%" colorInterpolationFilters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".28" numOctaves="2" seed="7" result="w"/>
<feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".4" numOctaves="3" seed="5" result="n"/>
<feDiffuseLighting in="n" surfaceScale="3.5" diffuseConstant="1.3" lightingColor="#ffffff" result="l">
<feDistantLight azimuth="235" elevation="55"/></feDiffuseLighting>
<feComposite in="l" in2="d" operator="arithmetic" k1="1.2" k2="0" k3="0" k4="0" result="t"/>
<feGaussianBlur in="d" stdDeviation="1.2" result="b"/>
<feSpecularLighting in="b" surfaceScale="4" specularConstant=".8" specularExponent="12" lightingColor="#ffb070" result="s">
<feDistantLight azimuth="60" elevation="40"/></feSpecularLighting>
<feComposite in="s" in2="d" operator="in" result="s2"/>
<feComposite in="t" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".8" k4="0"/></filter>
<filter id="frame-lava" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".022 .06" numOctaves="3" seed="11" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 .42  0 0 0 0 .05  2.2 0 0 0 -.6" result="a"/>
<feComponentTransfer in="a" result="c">
<feFuncA type="table" tableValues="0 0 0 0 0 .5 1 .5 0 0 0 0 0"/></feComponentTransfer>
<feComponentTransfer in="a" result="h0">
<feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 0"/></feComponentTransfer>
<feColorMatrix in="h0" type="matrix" values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .45  0 0 0 1 0" result="hot"/>
<feGaussianBlur in="c" stdDeviation="2.5" result="g"/>
<feMerge result="m">
<feMergeNode in="g"/>
<feMergeNode in="c"/>
<feMergeNode in="hot"/></feMerge>
<feComposite in="m" in2="SourceAlpha" operator="in"/></filter>
<filter id="frame-metal" x="-10%" y="-60%" width="120%" height="220%" colorInterpolationFilters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="1" result="b"/>
<feSpecularLighting in="b" surfaceScale="5" specularConstant="1.1" specularExponent="26" lightingColor="#fff6d0" result="s">
<feDistantLight azimuth="235" elevation="45"/></feSpecularLighting>
<feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
<feDiffuseLighting in="b" surfaceScale="4" diffuseConstant="1.05" lightingColor="#ffffff" result="dl">
<feDistantLight azimuth="235" elevation="60"/></feDiffuseLighting>
<feComposite in="dl" in2="SourceGraphic" operator="arithmetic" k1="1.1" k2="0" k3="0" k4="0" result="t"/>
<feComposite in="t" in2="s2" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/></filter>
<filter id="frame-rime" x="0" y="0" width="100%" height="100%">
<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="1" result="n"/>
<feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3.2 -1.2" result="a"/>
<feComposite in="SourceGraphic" in2="a" operator="in"/></filter>
<linearGradient id="shade-ice" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stopColor="#ffffff"/>
<stop offset=".45" stopColor="#cfeaff"/>
<stop offset="1" stopColor="#6db6ec"/></linearGradient>
<linearGradient id="shade-leaf" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stopColor="#2f8a43"/>
<stop offset="1" stopColor="#7fd06a"/></linearGradient>
<linearGradient id="shade-leafd" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stopColor="#1c5e2e"/>
<stop offset="1" stopColor="#3f9c48"/></linearGradient>
<radialGradient id="shade-ember">
<stop offset="0" stopColor="#fff3b0"/>
<stop offset=".5" stopColor="#ff9a2e"/>
<stop offset="1" stopColor="#ff5a0000"/></radialGradient>
</defs></svg>
  );
}
