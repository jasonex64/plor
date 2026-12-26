import type { ReactNode } from "react";
import styles from "./logo.module.css";
import { BOX, CORNER, LOCKUP, PETAL, PETALS, WORD } from "./logo-shape";

// Plor's logo: three white petals in a blue square, and the word in Outfit beside it (docs/milestones/M32-logo.md,
// answers 3 and 4; drawn as the human picked it, docs/research/mocks/M32/4-petals-in-a-square.html). The same drawing
// makes the app's icons (src/app/icon.tsx, apple-icon.tsx), which have no stylesheet, so the colours are given here.
// Plor's blue (M20 20g, answer 130), in every theme (the M32 ticket, "Settled after the sheets").
export const BLUE = "#2457d6";
const PETAL_FILL = "#ffffff";

// The three petals alone, in the colour their place gives them: the front page's quiet mark behind its headline
// (docs/milestones/M27-front-page.md, 27c). The box is the petals' own reach about their meeting point, (32, 34), with
// the mock's margins (docs/research/mocks/27c/build.mjs: "-6 -4 76 76").
export function Petals({ className }: { className?: string }) {
  const { turns, about } = PETALS;
  return (
    <svg aria-hidden="true" viewBox="-6 -4 76 76" className={className}>
      {turns.map((deg) => (
        <path key={deg} d={PETAL} transform={`rotate(${deg} ${about[0]} ${about[1]})`} />
      ))}
    </svg>
  );
}

// The square and its petals in the 64 box. `corner` is 0 for an icon the phone cuts to its own shape.
export function Icon({ corner }: { corner: number }) {
  const { turns, about, scale, from, at } = PETALS;
  return (
    <>
      <rect data-square="" width={BOX} height={BOX} rx={corner} fill={BLUE} />
      <g fill={PETAL_FILL} transform={`translate(${at[0]} ${at[1]}) scale(${scale}) translate(${-from[0]} ${-from[1]})`}>
        {turns.map((deg) => (
          <path key={deg} data-petal="" d={PETAL} transform={`rotate(${deg} ${about[0]} ${about[1]})`} />
        ))}
      </g>
    </>
  );
}

// The icon, then the word in the text colour, as the sheet's lockup sets them. A drawing beside the page's own "Plor"
// heading, which screen readers have (src/app/shell.tsx), so it is hidden from them.
export function Logo() {
  const { icon, gap, baseline } = LOCKUP;
  return (
    <svg data-logo="" aria-hidden="true" viewBox={`0 0 ${icon + gap + WORD.width} ${icon}`} className={styles.logo}>
      <g data-part="icon" transform={`scale(${icon / BOX})`}>
        <Icon corner={CORNER} />
      </g>
      <path data-part="word" d={WORD.d} fill="currentColor" transform={`translate(${icon + gap} ${baseline})`} />
    </svg>
  );
}

// For the app's icons (next/og draws them, with no stylesheet). The tab's icon is the rounded square; the others fill
// their square to the edges, for the phone to cut to its own shape, the petals inside the safe circle
// (src/app/logo-shape.test.ts).
const picture = (px: number, children: ReactNode) => (
  <div style={{ display: "flex", width: "100%", height: "100%" }}>
    <svg width={px} height={px} viewBox={`0 0 ${BOX} ${BOX}`}>
      {children}
    </svg>
  </div>
);
export const tabIcon = (px: number) => picture(px, <Icon corner={CORNER} />);
export const squareIcon = (px: number) => picture(px, <Icon corner={0} />);
