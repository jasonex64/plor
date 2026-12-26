// The looks' display fonts, files in the repo with their OFL licences beside them (src/app/fonts/; SOURCES.md, Google Fonts). All
// declared here, which the root layout loads (src/app/layout.tsx), and not beside each look: a stylesheet that comes later with a font
// of its own makes Chromium load every font again, the site's too, and a page sliding in waits for them
// (docs/milestones/M46-faster-site.md; e2e/first-reads.e2e.ts). A declaration fetches nothing: with `preload: false`
// (node_modules/next/dist/docs/01-app/03-api-reference/02-components/font.md) the browser gets a file only once text is drawn in it.
// Each constant's name is its font's family name in the page, which e2e tests look for.
import localFont from "next/font/local";

// Gochi Hand: Offbeat's album (DECISIONS.md, 2026-11-28), Biggest Fan's tile on Live, and its rooms' display font (--disp in
// docs/research/mocks/33a/favorites-scribble.html).
export const gochiHand = localFont({ src: "./fonts/GochiHand-latin.woff2", weight: "400", variable: "--font-album", preload: false });
export const gochiHandTile = localFont({ src: "./fonts/GochiHand-latin.woff2", weight: "400", variable: "--font-live-tile", preload: false });
export const gochiHandLive = localFont({ src: "./fonts/GochiHand-latin.woff2", weight: "400", variable: "--font-live-display", preload: false });
// Patrick Hand: the same rooms' text (--body in that mock).
export const patrickHand = localFont({ src: "./fonts/PatrickHand-latin.woff2", weight: "400", variable: "--font-live-body", preload: false });

// Caveat Brush: Fragments' doodle (DECISIONS.md, 2026-11-28).
export const caveatBrush = localFont({ src: "./fonts/CaveatBrush-latin.woff2", weight: "400", variable: "--font-doodle", preload: false });

// Lilita One: Tilt's toy, and Fragments in play as cut paper and Speed Dial in play as a radio (DECISIONS.md, 2026-12-26).
export const lilitaOne = localFont({ src: "./fonts/LilitaOne-latin.woff2", weight: "400", variable: "--font-toy", preload: false });
export const lilitaOnePaper = localFont({ src: "./fonts/LilitaOne-latin.woff2", weight: "400", variable: "--font-cutpaper", preload: false });
export const lilitaOneRadio = localFont({ src: "./fonts/LilitaOne-latin.woff2", weight: "400", variable: "--font-radio", preload: false });

// Planted's five (DECISIONS.md, 2026-12-25, "Planted's look has five fonts").
const plantedHead = localFont({ src: "./fonts/AbrilFatface-latin.woff2", weight: "400", variable: "--font-planted-head", preload: false });
const plantedBlock = localFont({ src: "./fonts/Anton-latin.woff2", weight: "400", variable: "--font-planted-block", preload: false });
const plantedBody = localFont({ src: "./fonts/Bitter-latin.woff2", weight: "100 900", variable: "--font-planted-body", preload: false });
const plantedPen = localFont({ src: "./fonts/PermanentMarker-latin.woff2", weight: "400", variable: "--font-planted-pen", preload: false });
const plantedType = localFont({ src: "./fonts/SpecialElite-latin.woff2", weight: "400", variable: "--font-planted-type", preload: false });
export const PLANTED = [plantedHead, plantedBlock, plantedBody, plantedPen, plantedType].map((font) => font.variable).join(" ");
