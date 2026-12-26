"use client";

// Planted's look, in pieces (docs/milestones/M36-36b-match.md, "The look"; every shape and number here is
// docs/research/mocks/36a/index.html's unless it says otherwise): the cutting mat, the ransom letters, the players'
// characters and the newsroom's things (docs/milestones/M36-36d-new-look.md), the desk, and the "is writing" scribble.
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { PLANTED } from "../../look-fonts";
import styles from "./planted.module.css";

// Class names of the look's sheet, the falsy ones left out.
export const c = (...names: (string | false | null | undefined)[]): string =>
  names
    .filter((name): name is string => Boolean(name))
    .map((name) => styles[name])
    .join(" ");

// The mat, window to window. low: the clock is in its last 10 seconds; low5: its last 5.
export function Mat({ low = false, low5 = false, children }: { low?: boolean; low5?: boolean; children: ReactNode }) {
  return <div className={`${c("mat", low && "low", low5 && "low5")} ${PLANTED}`}>{children}</div>;
}

// Cut-out letters: the same text always gets the same cut-outs (docs/research/mocks/36a/index.html, ransom).
export function Ransom({ text, as: Tag = "span", className = "" }: { text: string; as?: "span" | "h1" | "h2"; className?: string }) {
  return (
    <Tag className={`${styles.ransom} ${className}`} aria-label={text}>
      {/* A word never breaks across lines. at: a letter's place in the whole text. */}
      {text.split(" ").map((word, n, words) => {
        const at = words.slice(0, n).join(" ").length + (n && 1);
        return (
          <span key={n} className={styles.word} aria-hidden="true">
            {[...word].map((ch, k) => {
              const i = at + k;
              const h = (ch.charCodeAt(0) * 31 + i * 17) % 97; // docs/research/mocks/36a/index.html, ransom
              const style = { "--r": (h % 13) - 6, "--y": (h % 5) - 2, "--i": i, fontSize: `${(92 + (h % 4) * 8) / 100}em` } as CSSProperties;
              return (
                <span key={i} className={c("rl", `k${h % 6}`)} style={style}>
                  {ch}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

// A seat's character, by the seat's number (0 to 7; src/live/state.ts, LivePlayer.colour): the desk tool it always was,
// drawn by GPT in the 1930s rubber hose style the human picked (docs/milestones/M36-36d-new-look.md, "The art"), in
// public/planted/. w and h: the picture's own size in pixels. face: where its face is, x, y and how wide a square shows it
// (docs/research/mocks/36d/index.html, P). hue: its paper, behind the face and on its strip's label.
type Tool = { name: string; art: string; w: number; h: number; face: [number, number, number]; hue: string; tilt: number };
// docs/research/mocks/36d/index.html, P; the tilts are docs/research/mocks/36a/index.html's, face.
const TOOLS: Tool[] = [
  { name: "pair of scissors", art: "scissors", w: 320, h: 766, face: [160, 275, 300], hue: "#ff9a85", tilt: -4 },
  { name: "glue bottle", art: "glue", w: 443, h: 669, face: [220, 285, 380], hue: "#ffb0cf", tilt: 3 },
  { name: "coffee mug", art: "mug", w: 399, h: 710, face: [190, 330, 420], hue: "#9be08f", tilt: -2 },
  { name: "pencil", art: "pencil", w: 350, h: 694, face: [151, 225, 350], hue: "#8ccdf7", tilt: 4 },
  { name: "tape roll", art: "tape", w: 379, h: 601, face: [190, 225, 370], hue: "#ffb561", tilt: -3 },
  { name: "ink bottle", art: "ink", w: 394, h: 569, face: [190, 215, 400], hue: "#cdb0ff", tilt: 2 },
  { name: "stapler", art: "stapler", w: 368, h: 626, face: [178, 185, 370], hue: "#7fe3d4", tilt: -4 },
  { name: "notepad", art: "notepad", w: 323, h: 575, face: [160, 185, 345], hue: "#ffe14d", tilt: 3 },
];

// Whom a picture is of: a name and a seat. Someone who left their seat keeps the tool of their ID.
export type Pictured = { id: number; name: string; colour: number | null };
const toolOf = (player: Pictured) => TOOLS[(player.colour ?? player.id) % TOOLS.length];
export const hueOf = (player: Pictured): string => toolOf(player).hue;
// A strip's tilt, one way for even seats and the other for odd.
export const tiltOf = (player: Pictured): string => ((player.colour ?? player.id) % 2 ? "-.4deg" : ".35deg");
// The whole staff, for a page with no room yet.
export const STAFF: Pictured[] = TOOLS.map((tool, seat) => ({ id: seat, name: `A ${tool.name}`, colour: seat }));

// A character's face on its paper, a cut-out square. slam: it lands, in a review's beat.
export function Face({ player, size, slam = false }: { player: Pictured; size: number; slam?: boolean }) {
  const tool = toolOf(player);
  const [x, y, across] = tool.face;
  const style = { "--ft": `${tool.tilt}deg`, "--hue": tool.hue } as CSSProperties;
  return (
    <span className={c("face", slam && "slam")} style={style}>
      <svg width={size} height={size} viewBox={`${x - across / 2} ${y - across / 2} ${across} ${across}`} role="img" aria-label={`${player.name}, a ${tool.name}`}>
        <image href={`/planted/${tool.art}.webp`} width={tool.w} height={tool.h} />
      </svg>
    </span>
  );
}
export const Faces = ({ players, size }: { players: Pictured[]; size: number }) => players.map((p) => <Face key={p.id} player={p} size={size} />);

// A character head to foot, as tall as its place's style sheet says. Beside the player's name, so for the eye only.
export function Figure({ player }: { player: Pictured }) {
  const { art, w, h } = toolOf(player);
  return (
    <svg className={styles.figure} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <image href={`/planted/${art}.webp`} width={w} height={h} />
    </svg>
  );
}

// The newsroom's things, drawn with the characters: what is used in a step stands by its heading, and one lies on the mat.
// The pictures' own sizes in pixels (public/planted/; docs/milestones/M36-36d-new-look.md, "The art").
const PROPS = {
  scissors: [341, 409],
  gluepot: [249, 428],
  pencil: [310, 323],
  lens: [309, 393],
  typewriter: [350, 374],
  stamp: [280, 366],
  clock: [305, 391],
  star: [330, 322],
} as const;
export type PropName = keyof typeof PROPS;
export function Prop({ name, className = "" }: { name: PropName; className?: string }) {
  const [w, h] = PROPS[name];
  return (
    <svg className={`${styles.prop} ${className}`} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <image href={`/planted/prop-${name}.webp`} width={w} height={h} />
    </svg>
  );
}

// The photograph on a front page: characters in a row, whatever is said of each under them.
export const Photo = ({ children, label, large = false }: { children: ReactNode; label?: string; large?: boolean }) => (
  <ul className={c("photo", large && "large")} aria-label={label}>
    {children}
  </ul>
);

// The desk (docs/research/mocks/36d/index.html, .grid): the paper on the left and what a player does on the right; on a
// phone the paper, then the work. bar: on a phone the work stays in view at the foot. on: the thing lying on the mat.
// first: there it comes before the paper, for the pages whose work is getting in.
export function Desk({ side, bar = false, first = false, on, className = "", children }: { side: ReactNode; bar?: boolean; first?: boolean; on: PropName; className?: string; children: ReactNode }) {
  return (
    <div className={`${c("desk", first && "first")} ${className}`}>
      <Prop name={on} className={styles.lying} />
      <div className={styles.paper}>{children}</div>
      <section className={c("side", bar && "bar")}>{side}</section>
    </div>
  );
}
// What to do now, with the thing it is done with.
export const Lead = ({ prop, children }: { prop?: PropName; children: ReactNode }) => (
  <div className={styles.lead}>
    {prop && <Prop name={prop} />}
    <h3>{children}</h3>
  </div>
);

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
export const Note = ({ children }: { children: ReactNode }) => <div className={styles.note}>{children}</div>;

// A clipping of The Plor Post. torn: the smaller one a review reads from. front: the front page, its name across the top.
export function Clip({ left = "The Plor Post", right = "Late edition", head, torn = false, front = false, children }: { left?: string; right?: string; head: string; torn?: boolean; front?: boolean; children: ReactNode }) {
  return (
    <div className={styles.clipwrap}>
      <article className={c("clip", torn && "torn", front && "front")}>
        <div className={styles.mast}>
          <span>{left}</span>
          {!front && <span>{right}</span>}
        </div>
        <h2>{head}</h2>
        <div className={styles.text}>{children}</div>
      </article>
    </div>
  );
}

// A strip of typewriter paper taped into a clipping, its writer on top, and beside them foot: the calls on it.
export function Strip({ player, label, className = "", foot, children }: { player: Pictured; label: string; className?: string; foot?: ReactNode; children: ReactNode }) {
  const style = { "--hue": hueOf(player), "--tilt": tiltOf(player) } as CSSProperties;
  return (
    <span className={`${styles.strip} ${className}`} style={style}>
      <span className={styles.who}>
        <Face player={player} size={32} /* docs/research/mocks/36d/index.html, .by */ />
        {label}
        {foot && <span className={styles.foot}>{foot}</span>}
      </span>
      {children}
    </span>
  );
}
