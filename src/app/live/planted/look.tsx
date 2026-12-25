"use client";

// Planted's look, in pieces (docs/milestones/M36-36b-match.md, "The look"; every shape and number here is
// docs/research/mocks/36a/index.html's unless it says otherwise): the cutting mat, the ransom letters, a player's picture
// (a desk tool with eyes, as a cut-out newspaper photo), pencil tally marks and the "is writing" scribble.
import localFont from "next/font/local";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import styles from "./planted.module.css";

// The look's five fonts (docs/DECISIONS.md, 2026-12-25, "Planted's look has five fonts"), files in src/app/fonts/ with
// their licences (docs/SOURCES.md), fetched only by a page that draws Planted.
const head = localFont({ src: "../../fonts/AbrilFatface-latin.woff2", weight: "400", variable: "--font-planted-head", preload: false });
const block = localFont({ src: "../../fonts/Anton-latin.woff2", weight: "400", variable: "--font-planted-block", preload: false });
const body = localFont({ src: "../../fonts/Bitter-latin.woff2", weight: "100 900", variable: "--font-planted-body", preload: false });
const pen = localFont({ src: "../../fonts/PermanentMarker-latin.woff2", weight: "400", variable: "--font-planted-pen", preload: false });
const type = localFont({ src: "../../fonts/SpecialElite-latin.woff2", weight: "400", variable: "--font-planted-type", preload: false });
export const FONTS = [head, block, body, pen, type].map((font) => font.variable).join(" ");

// Class names of the look's sheet, the falsy ones left out.
export const c = (...names: (string | false | null | undefined)[]): string =>
  names
    .filter((name): name is string => Boolean(name))
    .map((name) => styles[name])
    .join(" ");

// The mat, window to window. low: the clock is in its last 10 seconds; low5: its last 5.
export function Mat({ low = false, low5 = false, children }: { low?: boolean; low5?: boolean; children: ReactNode }) {
  return <div className={`${c("mat", low && "low", low5 && "low5")} ${FONTS}`}>{children}</div>;
}

// Cut-out letters: the same text always gets the same cut-outs (docs/research/mocks/36a/index.html, ransom).
export function Ransom({ text, as: Tag = "span", className = "" }: { text: string; as?: "span" | "h1" | "h2"; className?: string }) {
  return (
    <Tag className={`${styles.ransom} ${className}`} aria-label={text}>
      {[...text].map((ch, i) => {
        if (ch === " ") return <span key={i} className={styles.gap} aria-hidden="true" />;
        const h = (ch.charCodeAt(0) * 31 + i * 17) % 97;
        const style = { "--r": (h % 13) - 6, "--y": (h % 5) - 2, "--i": i, fontSize: `${(92 + (h % 4) * 8) / 100}em` } as CSSProperties;
        return (
          <span key={i} aria-hidden="true" className={c("rl", `k${h % 6}`)} style={style}>
            {ch}
          </span>
        );
      })}
    </Tag>
  );
}

// docs/research/mocks/36a/index.html, INK.
const INK = { stroke: "#1c1a16", strokeWidth: 1.7, strokeLinejoin: "round" } as const;
// docs/research/mocks/36a/index.html, eye.
const Eye = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={y} r="3.1" fill="#fff" stroke="#1c1a16" strokeWidth="1.3" />
    <circle cx={x + 0.6} cy={y + 0.5} r="1.5" fill="#1c1a16" />
  </>
);
// docs/research/mocks/36a/index.html, smile.
const Smile = ({ x, y, w }: { x: number; y: number; w: number }) => <path d={`M${x - w} ${y}Q${x} ${y + w} ${x + w} ${y}`} fill="none" stroke="#1c1a16" strokeWidth="1.5" strokeLinecap="round" />;

// A seat's desk tool and its paper colour, by the seat's number (0 to 7; src/live/state.ts, LivePlayer.colour). The first
// six are the mock's (docs/research/mocks/36a/index.html, TOOLS and HUES); the stapler and the notepad are drawn the same way for the rooms'
// seventh and eighth seats (docs/milestones/M36-36b-match.md, "The look").
const TOOLS: { name: string; hue: string; tilt: number; art: ReactNode }[] = [
  {
    name: "pair of scissors",
    hue: "#ffe14d",
    tilt: -4,
    art: (
      <>
        <path d="M17.5 27L27.5 5L30 7.5L22 28.5Z" fill="#dfe5e8" {...INK} />
        <path d="M22.5 27L12.5 5L10 7.5L18 28.5Z" fill="#c4ccd1" {...INK} />
        <circle cx="20" cy="22" r="1.3" fill="#1c1a16" />
        <circle cx="12.5" cy="33" r="6.5" fill="#fff" stroke="#d3202f" strokeWidth="3" />
        <circle cx="27.5" cy="33" r="6.5" fill="#fff" stroke="#d3202f" strokeWidth="3" />
        <circle cx="13.3" cy="33.6" r="2.2" fill="#1c1a16" />
        <circle cx="28.3" cy="33.6" r="2.2" fill="#1c1a16" />
      </>
    ),
  },
  {
    name: "glue bottle",
    hue: "#ff9dba",
    tilt: 3,
    art: (
      <>
        <path d="M15.5 16L20 4L24.5 16Z" fill="#ff8a3d" {...INK} />
        <rect x="11" y="16" width="18" height="25" rx="4" fill="#fffdf6" {...INK} />
        <rect x="11" y="32" width="18" height="5" fill="#8ccdf7" {...INK} />
        <Eye x={16.5} y={24} />
        <Eye x={23.5} y={24} />
        <Smile x={20} y={28.5} w={2.5} />
      </>
    ),
  },
  {
    name: "coffee mug",
    hue: "#9be08f",
    tilt: -2,
    art: (
      <>
        <path d="M14 9Q12 6 14 3M20 9Q18 6 20 3M26 9Q24 6 26 3" fill="none" stroke="#1c1a16" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M28 20Q37 20 37 27Q37 34 28 33" fill="none" stroke="#1c1a16" strokeWidth="3" />
        <rect x="8" y="13" width="21" height="27" rx="3" fill="#fffdf6" {...INK} />
        <rect x="8" y="13" width="21" height="4" rx="2" fill="#6b4a2f" {...INK} />
        <Eye x={14.5} y={25} />
        <Eye x={22.5} y={25} />
        <Smile x={18.5} y={31} w={3} />
      </>
    ),
  },
  {
    name: "pencil",
    hue: "#8ccdf7",
    tilt: 4,
    art: (
      <>
        <rect x="14" y="3" width="12" height="6" rx="2" fill="#ff8fa6" {...INK} />
        <rect x="14" y="9" width="12" height="3.5" fill="#c4ccd1" {...INK} />
        <rect x="14" y="12.5" width="12" height="19" fill="#ffd23d" {...INK} />
        <path d="M14 31.5L20 42L26 31.5Z" fill="#f1d7b0" {...INK} />
        <path d="M18.3 39L20 42L21.7 39Z" fill="#1c1a16" />
        <Eye x={17} y={19} />
        <Eye x={23} y={19} />
        <Smile x={20} y={24.5} w={2.3} />
      </>
    ),
  },
  {
    name: "tape roll",
    hue: "#ffb561",
    tilt: -3,
    art: (
      <>
        <path d="M30 31L39 35L37.5 39L28 35Z" fill="#fff1a8" {...INK} />
        <circle cx="19" cy="23" r="15" fill="#fff1a8" {...INK} />
        <circle cx="19" cy="26" r="5.5" fill="#1c1a16" />
        <path d="M15.5 28.5Q19 31.5 22.5 28.5" fill="none" stroke="#ff8fa6" strokeWidth="2" strokeLinecap="round" />
        <Eye x={13.5} y={15.5} />
        <Eye x={24.5} y={15.5} />
      </>
    ),
  },
  {
    name: "ink bottle",
    hue: "#cdb0ff",
    tilt: 2,
    art: (
      <>
        <rect x="13" y="4" width="14" height="6" rx="1.5" fill="#1c1a16" />
        <rect x="15.5" y="10" width="9" height="6" fill="#3b4f8f" {...INK} />
        <path d="M8 20Q8 16 12 16H28Q32 16 32 20V37Q32 41 28 41H12Q8 41 8 37Z" fill="#3b4f8f" {...INK} />
        <rect x="11" y="21" width="18" height="15" rx="2" fill="#fffdf6" {...INK} />
        <Eye x={16.5} y={27} />
        <Eye x={23.5} y={27} />
        <Smile x={20} y={31} w={2.2} />
      </>
    ),
  },
  {
    name: "stapler",
    hue: "#7fe3d4",
    tilt: -4,
    art: (
      <>
        <rect x="4" y="33" width="33" height="6" rx="2" fill="#c4ccd1" {...INK} />
        <path d="M6 31L7 20Q8 13 16 13H30Q37 13 37 21V27L8 33Z" fill="#d3202f" {...INK} />
        <rect x="9" y="29" width="24" height="3" fill="#8d887b" {...INK} />
        <Eye x={17} y={21} />
        <Eye x={25} y={21} />
        <Smile x={21} y={25.5} w={2.4} />
      </>
    ),
  },
  {
    name: "notepad",
    hue: "#ff8f7a",
    tilt: 3,
    art: (
      <>
        <path d="M8 8H32V34L26 41H8Z" fill="#fffdf6" {...INK} />
        <path d="M32 34H26V41Z" fill="#c4ccd1" {...INK} />
        <rect x="8" y="5" width="24" height="6" fill="#3b4f8f" {...INK} />
        <path d="M12 3V9M17 3V9M23 3V9M28 3V9" fill="none" stroke="#1c1a16" strokeWidth="1.6" strokeLinecap="round" />
        <Eye x={16} y={21} />
        <Eye x={24} y={21} />
        <Smile x={20} y={27} w={2.8} />
      </>
    ),
  },
];
// The halftone dots behind a tool (docs/research/mocks/36a/index.html, face).
const DOT_ROWS = [6, 14, 22, 30, 38];
// docs/research/mocks/36a/index.html, face.
const DOT_COLUMNS = [4, 12, 20, 28, 36];

// Whom a picture is of: a name and a seat. Someone who left their seat keeps the tool of their ID.
export type Pictured = { id: number; name: string; colour: number | null };
const toolOf = (player: Pictured) => TOOLS[(player.colour ?? player.id) % TOOLS.length];
export const hueOf = (player: Pictured): string => toolOf(player).hue;
// A strip's tilt, one way for even seats and the other for odd.
export const tiltOf = (player: Pictured): string => ((player.colour ?? player.id) % 2 ? "-.4deg" : ".35deg");

// slam: it lands, in a review's beat (docs/research/mocks/36a/index.html, face).
export function Face({ player, size, slam = false }: { player: Pictured; size: number; slam?: boolean }) {
  const tool = toolOf(player);
  const style = { "--ft": `${tool.tilt}deg`, "--fi": TOOLS.indexOf(tool) } as CSSProperties;
  return (
    <span className={c("face", slam && "slam")} style={style}>
      <svg width={size} height={Math.round(size * 1.1)} viewBox="0 0 40 44" role="img" aria-label={`${player.name}, a ${tool.name}`}>
        <rect width="40" height="44" fill={tool.hue} />
        <g fill="rgba(28,26,22,.14)">
          {DOT_ROWS.map((y, row) => DOT_COLUMNS.map((x) => <circle key={`${x} ${y}`} cx={x + (row % 2) * 4} cy={y} r="1.5" />))}
        </g>
        {tool.art}
      </svg>
    </span>
  );
}
export const Faces = ({ players, size, slam = false }: { players: Pictured[]; size: number; slam?: boolean }) => players.map((p) => <Face key={p.id} player={p} size={size} slam={slam} />);

// Pencil tally marks, in fives (docs/research/mocks/36a/index.html, tally).
export function Tally({ n }: { n: number }) {
  if (!n) return <span className={styles.small}>none</span>;
  let d = "";
  let x = 3;
  for (let i = 1; i <= n; i++) {
    if (i % 5 === 0) {
      d += `M${x - 30} 17L${x - 2} 5`;
      x += 8;
    } else {
      d += `M${x} 3L${x + (i % 2 ? 1 : -1)} 19`;
      x += 7;
    }
  }
  return (
    <svg className={styles.tally} width={x + 2} height="22" viewBox={`0 0 ${x + 2} 22`} role="img" aria-label={String(n)}>
      <path d={d} />
    </svg>
  );
}

// Someone is writing: a pencil line that draws itself and rubs itself out.
export const Scribble = () => (
  <svg className={styles.scribble} width="74" height="16" viewBox="0 0 74 16" aria-hidden="true">
    <path pathLength="1" d="M2 9Q6 1 10 9T18 9T26 9T34 9T42 9T50 9T58 9T66 9T72 8" />
  </svg>
);

// A block-letter button: black, the main one red, or quiet in outline.
export function Btn({ go = false, quiet = false, className = "", ...rest }: { go?: boolean; quiet?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" {...rest} className={`${c("btn", go && "go", quiet && "quiet")} ${className}`} />;
}

// A note of typewriter paper on the mat.
export const Note = ({ pop = false, children }: { pop?: boolean; children: ReactNode }) => <div className={c("note", pop && "pop")}>{children}</div>;

// A clipping of The Plor Post. torn: the smaller one a review reads from.
export function Clip({ left = "The Plor Post", right = "Late edition", head, torn = false, children }: { left?: string; right?: string; head: string; torn?: boolean; children: ReactNode }) {
  return (
    <div className={styles.clipwrap}>
      <article className={c("clip", torn && "torn")}>
        <div className={styles.mast}>
          <span>{left}</span>
          <span>{right}</span>
        </div>
        <h2>{head}</h2>
        <div className={styles.text}>{children}</div>
      </article>
    </div>
  );
}

// A strip of typewriter paper taped into a clipping, its writer's label on its corner.
export function Strip({ player, label, className = "", children }: { player: Pictured; label: string; className?: string; children: ReactNode }) {
  const style = { "--hue": hueOf(player), "--tilt": tiltOf(player) } as CSSProperties;
  return (
    <span className={`${styles.strip} ${className}`} style={style}>
      {children}
      <span className={styles.who}>
        <Face player={player} size={18} /* docs/research/mocks/36a/index.html, strip */ />
        {label}
      </span>
    </span>
  );
}
