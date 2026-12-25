"use client";

// The live rooms' crayon, as React (docs/milestones/M33-33b-rooms.md; the look the human approved is
// docs/research/mocks/33a/favorites-scribble.html): wobbly wax lines with the paper's grain, a slow soft wiggle that stops
// under prefers-reduced-motion, muted decor, and a player's drawing in the same crayon wherever it shows. The geometry is
// src/app/live/crayon-lines.ts; the classes are src/app/live/live.module.css.
import localFont from "next/font/local";
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { Drawing } from "@/live/state";
import {
  DOODLES,
  INK,
  OBJ_PICS,
  OUTLINE_PAD,
  SHEET,
  SQUIGGLE,
  STEP_MS,
  TAN,
  VARS,
  crayonEdge,
  drawingStrokes,
  outlinePaths,
  phase,
  rng,
  seedOf,
  sketchLines,
  type DoodleName,
  type ObjName,
  type Stroke,
} from "./crayon-lines";
import styles from "./live.module.css";

// The mock's two fonts (docs/research/mocks/33a/favorites-scribble.html, --disp and --body): Gochi Hand, which Offbeat's
// album has already (src/app/album.tsx), and Patrick Hand, each a file in the repo with its OFL licence beside it
// (src/app/fonts/; SOURCES.md, Google Fonts), loaded here as the other looks load theirs, with `preload: false`
// (node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md) so only a live page fetches them.
const gochiHand = localFont({ src: "../fonts/GochiHand-latin.woff2", weight: "400", variable: "--font-live-display", preload: false });
const patrickHand = localFont({ src: "../fonts/PatrickHand-latin.woff2", weight: "400", variable: "--font-live-body", preload: false });

let textures: { grain: string; fibre: string } | null = null;
// Paper tooth for the wax, and fibres for the paper: two small tiles made once
// (docs/research/mocks/33a/favorites-scribble.html, makeTextures).
function makeTextures(): { grain: string; fibre: string } {
  const size = 128;
  const r = rng(11);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(size, size);
  const coarse = Array.from({ length: 32 * 32 }, r);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = r() * 0.72 + coarse[(y >> 2) * 32 + (x >> 2)] * 0.28;
      img.data[(y * size + x) * 4 + 3] = v < 0.17 ? 95 : v < 0.3 ? 200 : 255;
    }
  ctx.putImageData(img, 0, 0);
  const f = document.createElement("canvas");
  f.width = f.height = 160;
  const fx = f.getContext("2d")!;
  for (let i = 0; i < 260; i++) {
    fx.fillStyle = `rgba(110,80,40,${0.04 + r() * 0.07})`;
    fx.fillRect(r() * 160, r() * 160, 1 + r() * 3, 1);
  }
  return { grain: `url(${c.toDataURL()})`, fibre: `url(${f.toDataURL()})` };
}

// The sheet of paper a live page is drawn on: the whole window, light in every theme (docs/milestones/M33-33b-rooms.md).
// It carries the fonts and the two textures, and steps its lines through their drawings, there and back: "Off under reduced
// motion and while the tab is hidden" (docs/research/mocks/33a/favorites-scribble.html, setBoil). The step is an attribute
// on the sheet, set straight on the element, so twelve steps a second render nothing in React.
export function Paper({ children }: { children: ReactNode }) {
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sheet.current!;
    textures ??= makeTextures();
    el.style.setProperty("--grain", textures.grain);
    el.style.setProperty("--fibre", textures.fibre);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setInterval> | undefined;
    let step = 0;
    const set = () => {
      clearInterval(timer);
      timer = undefined;
      delete el.dataset.f;
      if (reduce.matches) return;
      timer = setInterval(() => {
        if (document.hidden) return;
        step = (step + 1) % (2 * VARS - 2);
        el.dataset.f = String(step < VARS ? step : 2 * VARS - 2 - step);
      }, STEP_MS);
    };
    set();
    reduce.addEventListener("change", set);
    return () => {
      reduce.removeEventListener("change", set);
      clearInterval(timer);
    };
  }, []);
  return (
    <div ref={sheet} className={`${gochiHand.variable} ${patrickHand.variable} ${styles.frame}`}>
      {children}
    </div>
  );
}

// One drawing of a line for each step; a still line has only the one, and no step hides it.
function Steps({ count, children }: { count: number; children: (k: number) => ReactNode }) {
  return Array.from({ length: count }, (_, k) => (
    <g key={k} data-v={count === 1 ? undefined : k}>
      {children(k)}
    </g>
  ));
}

// The crayon outline of the element it is put in, which must be styles.rough: an svg behind the element's content, drawn
// again whenever the element changes size (docs/research/mocks/33a/favorites-scribble.html, drawRough and roughObserver).
export function Outline({
  shape = "rect",
  fill,
  stroke = INK,
  sw = 3.2, // docs/research/mocks/33a/favorites-scribble.html, drawRough: data-sw's default
  r = 13, // docs/research/mocks/33a/favorites-scribble.html, drawRough: data-r's default
  dash,
  still = false,
  ph,
}: {
  shape?: "rect" | "circle" | "line";
  fill?: string;
  stroke?: string;
  sw?: number;
  r?: number;
  dash?: string;
  still?: boolean;
  // Its place in the slow sway, when what it outlines sways with it and so gives the place itself.
  ph?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const seed = seedOf(useId());
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const host = svg.current!.parentElement!;
    const measure = () => setSize((was) => (was?.w === host.offsetWidth && was.h === host.offsetHeight ? was : { w: host.offsetWidth, h: host.offsetHeight }));
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    measure();
    return () => observer.disconnect();
  }, []);
  const dashed = dash !== undefined;
  const paths = useMemo(
    () => (size && size.w && size.h ? outlinePaths(size.w, size.h, { shape, sw, r, dashed, still, seed }) : null),
    [size, shape, sw, r, dashed, still, seed],
  );
  const box = size ?? { w: 0, h: 0 };
  return (
    <svg
      ref={svg}
      aria-hidden="true"
      className={`${styles.rb} ${styles.wax}`}
      width={box.w + 2 * OUTLINE_PAD}
      height={box.h + 2 * OUTLINE_PAD}
      viewBox={`${-OUTLINE_PAD} ${-OUTLINE_PAD} ${box.w + 2 * OUTLINE_PAD} ${box.h + 2 * OUTLINE_PAD}`}
      style={{ "--ph": ph ?? phase(seed, 1.37) } as CSSProperties} // docs/research/mocks/33a/favorites-scribble.html, drawRough
    >
      {paths && (
        <>
          {fill && shape !== "line" && <path d={paths.first[0]} fill={fill} />}
          <Steps count={paths.first.length}>
            {(k) => (
              <g fill="none" stroke={stroke} strokeLinecap="round" strokeLinejoin="round">
                <path d={paths.first[k]} strokeWidth={sw} strokeDasharray={dash} />
                {/* "a second, lighter pass of the crayon" (docs/research/mocks/33a/favorites-scribble.html, drawRough) */}
                {paths.second && <path d={paths.second[k]} strokeWidth={sw * 0.6} opacity={0.5} />}
              </g>
            )}
          </Steps>
        </>
      )}
    </svg>
  );
}

// A loose crayon drawing in a 100 by 100 square (docs/research/mocks/33a/favorites-scribble.html, sketch).
function Sketch({
  strokes,
  jit,
  amp,
  gap = 0,
  seed,
  still = false,
  size = 100,
  className,
  style,
}: {
  strokes: Stroke[];
  jit: number;
  amp: number;
  gap?: number;
  seed: number;
  still?: boolean;
  // The side of the square it is drawn in.
  size?: number;
  className: string;
  style?: CSSProperties;
}) {
  const lines = useMemo(() => sketchLines(strokes, { jit, amp, gap, seed, still }), [strokes, jit, amp, gap, seed, still]);
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${size} ${size}`} className={`${className} ${styles.wax}`} style={style}>
      <Steps count={still ? 1 : VARS}>
        {(k) => lines.map((line, i) => <path key={i} d={line.moves[k]} stroke={line.stroke} strokeWidth={line.width} opacity={line.opacity} />)}
      </Steps>
    </svg>
  );
}

// A player's portrait: their drawing, or the squiggle of someone who hasn't drawn one, in their crayon inside a circle of
// it. The same lines wherever it shows; a small one in the chat is drawn once (still), so it doesn't breathe
// (docs/research/mocks/33a/favorites-scribble.html, picSvg and avatar).
export function Portrait({ player, colour, drawing, still = false, className = "" }: { player: number; colour: number | null; drawing: Drawing | undefined; still?: boolean; className?: string }) {
  const edge = crayonEdge(colour);
  const strokes = useMemo(() => drawingStrokes(drawing?.length ? drawing : SQUIGGLE), [drawing]);
  return (
    <span className={`${styles.av} ${styles.rough} ${className}`}>
      <Outline shape="circle" fill={SHEET} stroke={edge} sw={still ? 2.4 : 3} still={still} /* docs/research/mocks/33a/favorites-scribble.html, avatar */ />
      <Sketch strokes={strokes} jit={0.9} amp={1.3} seed={player * 97 + 5} still={still} className={styles.pic} style={{ stroke: edge }} /* docs/research/mocks/33a/favorites-scribble.html, picSvg */ />
    </span>
  );
}

// The ink on the drawing pad: the strokes as they are, in the player's crayon with the wax's grain, so what is drawn is what
// the portrait will show (docs/research/mocks/33a/favorites-scribble.html, paintPad).
export function PadInk({ drawing, colour }: { drawing: Drawing; colour: number | null }) {
  const strokes = useMemo(() => drawingStrokes(drawing), [drawing]);
  return <Sketch strokes={strokes} jit={0} amp={0} seed={1} still className={styles.ink} style={{ stroke: crayonEdge(colour) }} />;
}

export function Doodle({ name, seed, className = "", style }: { name: DoodleName; seed: number; className?: string; style?: CSSProperties }) {
  // docs/research/mocks/33a/favorites-scribble.html, doodle: jit 1, amp 1.7, gap 8, and its place in the sway.
  return <Sketch strokes={DOODLES[name]} jit={1} amp={1.7} gap={8} seed={seed} className={`${styles.dd} ${className}`} style={{ "--ph": phase(seed, 2.3), ...style } as CSSProperties} />;
}

// An objective's picture (docs/research/mocks/33a/favorites-scribble.html, objPic).
export function ObjPic({ name }: { name: ObjName }) {
  // docs/research/mocks/33a/favorites-scribble.html, objPic: a 48 square, jit 0.5, amp 0.9, gap 4, and its seed.
  return <Sketch strokes={OBJ_PICS[name]} jit={0.5} amp={0.9} gap={4} size={48} seed={40 + name.length * 7 + name.charCodeAt(0)} className={styles.opic} />;
}

// The room's decor, behind everything and for the eye only: a column of doodles down each side where the window is wide
// enough, and on a phone a lamp at the top and a band along the floor (docs/research/mocks/33a/favorites-scribble.html,
// buildDecor, whose doodles and seeds these are).
export function Decor() {
  return (
    <div className={styles.decor} aria-hidden="true">
      <div className={`${styles.dcol} ${styles.dcolLeft}`}>
        <Doodle name="window" seed={21} />
        <Doodle name="plant" seed={22} />
        <Doodle name="crayons" seed={23} />
      </div>
      <div className={`${styles.dcol} ${styles.dcolRight}`}>
        <Doodle name="notes" seed={24} />
        <Doodle name="mug" seed={25} />
        <Doodle name="cat" seed={26} />
      </div>
      <Doodle name="lamp" seed={26} className={styles.dlamp} />
      <div className={styles.dband}>
        <Doodle name="plant" seed={27} />
        <Doodle name="crayons" seed={28} />
        <Doodle name="mug" seed={29} />
        <Doodle name="cat" seed={30} />
        <span className={`${styles.floor} ${styles.rough}`}>
          <Outline shape="line" stroke={TAN} sw={3} />
        </span>
      </div>
    </div>
  );
}

// The mock's icons, drawn in its hand (docs/research/mocks/33a/favorites-scribble.html, ICONS), and a door for Leave and a
// flag for ending a match, drawn for this page in the same 24 by 24 box and line.
const ICONS = {
  chat: "M4 5.5h16v10.5h-9l-4.5 3.5v-3.5H4z",
  x: "M6 6l12 12M18 6L6 18",
  pencil: "M4.5 19.5l1-4.5L16.5 4l3.5 3.5L9 18.5zM14 6.5l3.5 3.5",
  crown: "M4 18.5L5.5 8l4.5 5 2-7.5 2 7.5 4.5-5L20 18.5z",
  send: "M4 12l16-7-6 15-2.5-6z",
  eye: "M3 12c3-4.6 6-6.5 9-6.5s6 1.9 9 6.5c-3 4.6-6 6.5-9 6.5S6 16.6 3 12zM12 9.6a2.4 2.4 0 1 0 .01 0z",
  leave: "M13.5 4.5h-8v15h8M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5",
  up: "M6 14.5l6-6 6 6",
  down: "M6 9.5l6 6 6-6",
  left: "M14.5 6l-6 6 6 6",
  right: "M9.5 6l6 6-6 6",
  grip: "M5 8.5h14M5 12.5h14M5 16.5h14",
  hate: "M12 20C3 13.5 3.5 5.5 8 5.5c2.2 0 3.6 1.6 4 3 .4-1.4 1.8-3 4-3 4.5 0 5 8-4 14.5zM12 8.5l-1.8 3.2 3 1.8-1.7 3.2",
  clock: "M12 4.5a7.5 7.5 0 1 0 .01 0zM12 8v4.5l3 2",
  check: "M5 12.5l4.5 4.5L19 7",
  plor: "M6 5.5h12a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 17V7A1.5 1.5 0 0 1 6 5.5zM9.5 15.5V9h3a2 2 0 0 1 0 4h-3",
  scribble: "M3.5 15c2-7 4-7 5-1s3 4 4-2 3-6 4 0 2 3 4 0",
  // Ending a match early, drawn for this page like the door: a flag down.
  stop: "M6.5 20V4.5M6.5 5.5h11l-2.5 4 2.5 4h-11",
};
export const CROWN = ICONS.crown;

export function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.ic}>
      <path d={ICONS[name]} />
    </svg>
  );
}
