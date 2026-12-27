"use client";

// The Live tab's page (docs/milestones/M33-33h-live-rows.md; the human, 2026-12-26: "each game should take up the entire row
// instead of just a single card. the join a room shouldnt be a card but a simple section on the top"): a line to type a
// friend's room code, then a row for each live game, in that game's own look, with its picture, Play and How to play. It
// reads nothing about the player, so it is the same signed in and signed out. The page and the code are the kit's own
// (docs/DESIGN.md, "A calm frame, loud moments"); only a game's row is a moment.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { LIVE_CODE_LENGTH, LIVE_MIN_PLAYERS, LIVE_SEATS, PLANTED_MIN_PLAYERS } from "@/config/tunables";
import { PointerCover } from "./cover";
import { HowToPlay } from "./how-to-play";
import { FAN_STEPS, FanArt, FanTitle, fanSlides } from "./live/fan-art";
import { GAME_NAME } from "./live/name";
import { Ransom } from "./live/planted/look";
import { PLANTED_NAME } from "./live/planted/name";
import { PLANTED_SLIDES, PLANTED_STEPS, PlantedArt } from "./live/planted/row-art";
import { cleanCode } from "./live/rooms";
import { PLANTED, gochiHandTile, patrickHand } from "./look-fonts";
import { FORWARD } from "./slide";
import styles from "./live-games.module.css";

// The live games, in the page's order. title: the name as the game draws it. line: what it is, in one line that fits
// (Planted's is its lobby's own, docs/milestones/M36-36b-match.md, "The screens"). players: how few and how many can play.
// Art, slides: given an ID for what a drawing refers to.
type LiveGame = {
  name: string;
  title: ReactNode;
  line: string;
  players: [number, number];
  href: string;
  Art: (props: { id: string }) => ReactNode;
  steps: readonly string[];
  slides: (id: string) => ReactNode[];
  look: string;
};
const LIVE_GAMES: LiveGame[] = [
  {
    name: GAME_NAME,
    title: <FanTitle />,
    line: "Guess each other's favorites.",
    players: [LIVE_MIN_PLAYERS, LIVE_SEATS],
    href: "/live/biggest-fan",
    Art: FanArt,
    steps: FAN_STEPS,
    slides: fanSlides,
    look: `${styles.crayon} ${gochiHandTile.variable} ${patrickHand.variable}`,
  },
  {
    name: PLANTED_NAME,
    title: <Ransom text={PLANTED_NAME} />,
    line: "Sneak a code word into the news.",
    players: [PLANTED_MIN_PLAYERS, LIVE_SEATS],
    href: "/live/planted",
    Art: PlantedArt,
    steps: PLANTED_STEPS,
    slides: () => PLANTED_SLIDES,
    look: `${styles.newsroom} ${PLANTED}`,
  },
];

export function LiveGames() {
  return (
    <div className={styles.live}>
      <JoinRoom />
      {LIVE_GAMES.map((game) => (
        <Row key={game.href} game={game} />
      ))}
    </div>
  );
}

function Row({ game: { name, title, line, players, href, Art, steps, slides, look } }: { game: LiveGame }) {
  const id = useId();
  const [few, many] = players;
  return (
    <section aria-label={name} className={`${styles.row} ${look}`}>
      {/* Anywhere on the row plays, as Play does (cover.tsx). */}
      <PointerCover href={href} transitionTypes={FORWARD} />
      <div className={styles.inside}>
        <div className={styles.words}>
          <h2>{title}</h2>
          <p className={styles.line}>{line}</p>
          <p className={styles.players}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M4 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M14 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0M1 20c0-9 14-9 14 0zM16 20c0-3-.6-4.6-1.7-6 4-1.5 8.7.6 8.7 6z" />
            </svg>
            {few} to {many}
            <span className="sr-only"> players</span>
          </p>
          <div className={styles.ways}>
            <Link href={href} transitionTypes={FORWARD}>
              Play
            </Link>
            <HowToPlay steps={steps} pictures={slides(id)} look={styles.how} />
          </div>
        </div>
        <div className={styles.art} aria-hidden="true">
          <Art id={id} />
        </div>
      </div>
    </section>
  );
}

// A friend's room, by its code: the room's page asks for a name (src/app/live/[code]). The code is cleaned as it is
// typed, as the rooms' own form cleans it (src/app/live/entry.tsx), and Join waits for a whole one. One field, drawn as a
// box for each letter: the boxes are for the eye, the field lies over them.
function JoinRoom() {
  const router = useRouter();
  const field = useId();
  const [code, setCode] = useState("");
  const join = (event: FormEvent) => {
    event.preventDefault();
    router.push(`/live/${code}`, { transitionTypes: FORWARD });
    // Next keeps this page, hidden, for the way back (cacheComponents): the field is empty again by then.
    setCode("");
  };
  return (
    <section aria-label="Join a room">
      <h2 className="sr-only">Join a room</h2>
      <form className={styles.join} onSubmit={join}>
        <label htmlFor={field}>Room code</label>
        <span className={styles.code}>
          {Array.from({ length: LIVE_CODE_LENGTH }, (_, i) => (
            <span key={i} aria-hidden="true" data-full={i < code.length || undefined} data-next={i === Math.min(code.length, LIVE_CODE_LENGTH - 1) || undefined}>
              {code[i]}
            </span>
          ))}
          <input
            id={field}
            value={code}
            onChange={(event) => setCode(cleanCode(event.target.value))}
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
        </span>
        <button type="submit" disabled={code.length !== LIVE_CODE_LENGTH}>
          Join
        </button>
      </form>
    </section>
  );
}
