"use client";

// The Live tab's page (docs/milestones/M33-33e-live-tab.md; the human's pick, 2026-12-25: "A page of live games"): a tile
// for each live game, in that game's own look, and a card to join a friend's room by its code. It reads nothing about
// the player, so it is the same signed in and signed out. The page and the join card are the kit's own (docs/DESIGN.md,
// "A calm frame, loud moments"); only a game's tile is a moment, its Play too (the human, 2026-12-25: "the play button
// clashes with the game card, they can be different and look according to the style of the card itself").
import localFont from "next/font/local";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { LIVE_CODE_LENGTH, LIVE_MIN_PLAYERS, LIVE_SEATS, PLANTED_MIN_PLAYERS } from "@/config/tunables";
import kit from "./kit.module.css";
import { INK, SHEET, crayonEdge, crayonWax, outlinePaths, rng, smoothOpen, type Point } from "./live/crayon-lines";
import { GAME_NAME } from "./live/name";
import { FONTS as PLANTED_FONTS, Ransom } from "./live/planted/look";
import { PLANTED_NAME } from "./live/planted/name";
import { cleanCode } from "./live/rooms";
import { FORWARD } from "./slide";
import styles from "./live-games.module.css";

// The live rooms' display font (src/app/live/crayon.tsx, --disp), for a tile's name: the file Offbeat's album and the
// rooms load already, with `preload: false` as they do, so only a page that draws the name fetches it.
const gochiHand = localFont({ src: "./fonts/GochiHand-latin.woff2", weight: "400", variable: "--font-live-tile", preload: false });

// The live games, in the page's order. A tile's one line is short (the human, 2026-12-24: "there's too much text on it");
// what Biggest Fan is comes from docs/milestones/M33-favorites-live-game.md ("they win tricks by knowing each other").
// title: the name as the tile draws it, when that isn't plain text. face: what is drawn behind the word Play, when the
// look's stylesheet can't draw it. Planted's line is its lobby's own
// (docs/milestones/M36-36b-match.md, "The screens").
type LiveGame = { name: string; title?: ReactNode; line: string; players: string; href: string; art: ReactNode; face?: ReactNode; look: string };
const LIVE_GAMES: LiveGame[] = [
  {
    name: GAME_NAME,
    line: "Guess each other's favorites.",
    players: `${LIVE_MIN_PLAYERS} to ${LIVE_SEATS} players`,
    href: "/live/biggest-fan",
    art: <FanArt />,
    face: <CrayonFace />,
    look: `${styles.crayon} ${gochiHand.variable}`,
  },
  {
    name: PLANTED_NAME,
    title: <Ransom text={PLANTED_NAME} />,
    line: "Sneak a code word into the news.",
    players: `${PLANTED_MIN_PLAYERS} to ${LIVE_SEATS} players`,
    href: "/live/planted",
    art: <ClippingArt />,
    look: `${styles.newsroom} ${PLANTED_FONTS}`,
  },
];

export function LiveGames() {
  return (
    <div className={styles.live}>
      <div className={styles.grid} data-count={LIVE_GAMES.length}>
        {LIVE_GAMES.map((game) => (
          <section key={game.href} aria-label={game.name} className={styles.cell}>
            <div className={`${kit.card} ${styles.tile} ${game.look}`}>
              <h2>{game.title ?? game.name}</h2>
              {game.art}
              <div className={styles.foot}>
                <p className={styles.line}>{game.line}</p>
                <p className={styles.players}>{game.players}</p>
                <Link href={game.href} transitionTypes={FORWARD} className={styles.play}>
                  {game.face}
                  Play
                </Link>
              </div>
            </div>
          </section>
        ))}
        <JoinRoom />
      </div>
    </div>
  );
}

// A friend's room, by its code: the room's page asks for a name (src/app/live/[code]). The code is cleaned as it is
// typed, as the rooms' own form cleans it (src/app/live/entry.tsx), and Join waits for a whole one.
function JoinRoom() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const join = (event: FormEvent) => {
    event.preventDefault();
    router.push(`/live/${code}`, { transitionTypes: FORWARD });
    // Next keeps this page, hidden, for the way back (cacheComponents): the field is empty again by then.
    setCode("");
  };
  return (
    <section aria-label="Join a room" className={`${kit.card} ${styles.join}`}>
      <h2>Join a room</h2>
      <form className={styles.form} onSubmit={join}>
        <label className={styles.label}>
          Room code
          <input
            className={styles.code}
            value={code}
            onChange={(event) => setCode(cleanCode(event.target.value))}
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </label>
        <button type="submit" disabled={code.length !== LIVE_CODE_LENGTH}>
          Join
        </button>
      </form>
    </section>
  );
}

// Biggest Fan's picture: five answer cards fanned out as a hand holds them, in the rooms' crayon: wax with the paper's
// tooth showing through, a wobbly edge drawn twice, ink scribbles for the words, and a heart on the card in front
// (docs/research/mocks/33a/favorites-scribble.html, "Crayon lines" and the hand; src/app/live/crayon-lines.ts draws the
// edges). Still, so nothing moves under any setting. The places and sizes are this drawing's own, first drawn for
// docs/milestones/M33-33e-live-tab.md. Its colours are the crayons', the same in every theme, as drawn art keeps its
// colours (docs/DECISIONS.md: Styling). For the eye only: the tile's name and line say the game.
const PAPER = "#f6efe0"; // src/app/live/live.module.css, .frame: --paper
// The drawing's own places and sizes (docs/milestones/M33-33e-live-tab.md): a card, and the fan it is turned in.
const CARD = { w: 60, h: 84, r: 10, sw: 3 };
// docs/milestones/M33-33e-live-tab.md: the fan's middle, its top, the point the cards turn about, and the degrees between two.
const FAN = { x: 120, top: 14, pivot: 196, turn: 15 };
// Left to right: yellow, pink, blue, orange, green (src/app/live/crayon-lines.ts, CRAYONS; docs/research/mocks/33a/favorites-scribble.html),
// each with its own wobble.
const CARDS = [3, 6, 4, 2, 0].map((colour, i, all) => {
  const edge = outlinePaths(CARD.w, CARD.h, { shape: "rect", sw: CARD.sw, r: CARD.r, dashed: false, still: true, seed: i + 5 });
  return { wax: crayonWax(colour), edge: crayonEdge(colour), first: edge.first[0], second: edge.second![0], turn: (i - (all.length - 1) / 2) * FAN.turn };
});
// A scribbled line, straying a little as a crayon does.
function scribble(points: Point[], seed: number): string {
  const rand = rng(seed);
  return smoothOpen(points.map(([x, y]) => [x + rand() * 2 - 1, y + rand() * 2 - 1]));
}
// A card's words, in the strip its neighbour leaves showing: its category, small, then its answer in two lines. The card
// in front shows whole, and holds a heart where its answer would be. This drawing's own points
// (docs/milestones/M33-33e-live-tab.md).
const WORDS = [scribble([[10, 13], [17, 12], [25, 13]], 3), scribble([[10, 30], [17, 29], [24, 31], [30, 30]], 4), scribble([[10, 41], [16, 42], [22, 40], [27, 41]], 5)];
// docs/milestones/M33-33e-live-tab.md: the heart's points.
const HEART = scribble([[30, 66], [17, 52], [15, 42], [22, 37], [30, 44], [38, 37], [45, 42], [43, 52], [30, 66]], 6);
// The widths and strengths of the lines: the edge's second pass at 0.6 of the first and half as strong
// (docs/research/mocks/33a/favorites-scribble.html, drawRough); the words' are this drawing's own.
const LINES = { second: 0.6, faint: 0.5, word: 3, strong: 0.85 };

// The paper's tooth: specks where the wax didn't take, as the rooms' grain (src/app/live/crayon.tsx, makeTextures), here
// as the browser's own noise (https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feTurbulence).
function Grain({ id }: { id: string }) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" />
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.5 1.7" />
      <feComposite in="SourceGraphic" operator="in" />
    </filter>
  );
}

// Biggest Fan's Play: the rooms' main button (src/app/live/parts.tsx, Btn: solid ink in a crayon outline, 3.2 wide with
// 13px corners, its second pass thinner), still, at the size .play gives it in the crayon look (live-games.module.css).
const FACE = { w: 96, h: 48, sw: 3.2, r: 13 }; // docs/research/mocks/33a/favorites-scribble.html, drawRough: sw and r; the size is .play's
// docs/milestones/M33-33e-live-tab.md: the seed is this drawing's own wobble.
const FACE_EDGE = outlinePaths(FACE.w, FACE.h, { shape: "rect", sw: FACE.sw, r: FACE.r, dashed: false, still: true, seed: 9 });

function CrayonFace() {
  const grain = useId();
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${FACE.w} ${FACE.h}`} className={styles.face} strokeLinecap="round" strokeLinejoin="round">
      <Grain id={grain} />
      <g filter={`url(#${grain})`} stroke={INK}>
        <path d={FACE_EDGE.first[0]} fill={INK} strokeWidth={FACE.sw} />
        <path d={FACE_EDGE.second![0]} fill="none" strokeWidth={FACE.sw * LINES.second} opacity={LINES.faint} />
      </g>
    </svg>
  );
}

function FanArt() {
  const grain = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 240 132" className={styles.art} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <Grain id={grain} />
      {CARDS.map((card, i) => (
        <g key={i} transform={`rotate(${card.turn} ${FAN.x} ${FAN.pivot}) translate(${FAN.x - CARD.w / 2} ${FAN.top})`}>
          {/* Paper under the wax, so the specks show paper and not the card behind. */}
          <path d={card.first} fill={PAPER} />
          <g filter={`url(#${grain})`}>
            <path d={card.first} fill={card.wax} stroke={card.edge} strokeWidth={CARD.sw} />
            <path d={card.second} stroke={card.edge} strokeWidth={CARD.sw * LINES.second} opacity={LINES.faint} />
            <g stroke={INK}>
              <path d={WORDS[0]} strokeWidth={2} opacity={LINES.faint} />
              {i === CARDS.length - 1 ? (
                <path d={HEART} strokeWidth={LINES.word} fill={SHEET} />
              ) : (
                <>
                  <path d={WORDS[1]} strokeWidth={LINES.word} opacity={LINES.strong} />
                  <path d={WORDS[2]} strokeWidth={LINES.word} opacity={LINES.strong} />
                </>
              )}
            </g>
          </g>
        </g>
      ))}
    </svg>
  );
}

// Planted's picture: a newspaper clipping on the cutting mat with a typewriter strip taped in, one word of it circled in
// red grease pencil and one pasted over in red, as a review leaves a caught word
// (docs/research/mocks/36a/index.html, .clip, .strip, .w.on and .w.code). Still, and for the eye only: the tile's name
// and line say the game. The places and sizes are this drawing's own, first drawn for docs/milestones/M36-36b-match.md;
// the colours are the mock's.
function ClippingArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 132" className={styles.art} fill="none" strokeLinecap="round">
      <g transform="rotate(-3 120 66)">
        <path d="M34 12L206 10L208 122L32 124Z" fill="#efe7d3" />
        <path d="M46 26H150" stroke="#1c1a16" strokeWidth="9" strokeLinecap="butt" />
        <path d="M46 36H194M46 39H194" stroke="#1c1a16" strokeWidth="1" />
        <path d="M46 50H194M46 60H176M46 106H194M46 115H150" stroke="#5c564a" strokeWidth="3" opacity="0.55" />
      </g>
      <g transform="rotate(2 120 82)">
        <path d="M26 70H214V96H26Z" fill="#fffdf6" />
        <path d="M26 70V96" stroke="#ffe14d" strokeWidth="10" strokeLinecap="butt" />
        <path d="M44 83H70M78 83H96M150 83H168M176 83H200" stroke="#1c1a16" strokeWidth="3.4" />
        <path d="M104 76H142V90H104Z" fill="#d3202f" />
        <path d="M110 83H136" stroke="#fff" strokeWidth="3.4" />
        <ellipse cx="187" cy="83" rx="18" ry="9" stroke="#d3202f" strokeWidth="2.6" transform="rotate(-4 187 83)" />
        <path d="M48 64L84 62L85 73L49 75Z" fill="#ffe98c" opacity="0.82" />
        <path d="M168 64L200 66L199 76L167 74Z" fill="#ffe98c" opacity="0.82" />
      </g>
    </svg>
  );
}
