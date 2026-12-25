"use client";

// The signed-out front page's own part (docs/milestones/M27-front-page.md, 27b; the mock the human said "Yes, you can build
// it" to, docs/research/mocks/27a/d-tidied.html): a tile for each game with a day, the game's colour all over, its name
// across the top, a picture, one line and the way in. Since 27c (the human, 2026-12-25, of docs/research/mocks/27c:
// "looks good") the page reads as a landing page: Sign in beside the logo, the day and the time to the next puzzles as
// two chips over the tiles, then what an account adds, shown as a board with frames on it, and the live games.
// The tiles read the visitor's own guest runs, as Today's cards read a player's (src/app/today-cards.tsx).
import { useEffect, useId, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import type { FrameId } from "@/dabloons/frames";
import { GAME, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import { Avatar } from "./avatar";
import { ButtonLink } from "./button-link";
import { useCountdown } from "./countdown";
import { dayText } from "./day-text";
import { FrontArt } from "./front-art";
import { TILE_BUTTON, frontTiles, type Tile } from "./front-tiles";
import { Emblem } from "./emblem";
import { FrameArt, framed } from "./frame";
import { BannerSkeleton, BigScore, NoPuzzleBanner, longDate } from "./game";
import { gameColour } from "./game-colour";
import { CLOCK_STEPS, GAME_2_STEPS, HowToPlay, TILT_STEPS } from "./how-to-play";
import kit from "./kit.module.css";
import { LiveGames } from "./live-games";
import { PAGE_BACK } from "./page-back";
import { PlaceBadge } from "./place-badge";
import { SIGN_IN_HREF } from "./sign-in-open";
import { FORWARD } from "./slide";
import { markToPlay } from "./to-play";
import { useDays } from "./today-cards";
import styles from "./front-page.module.css";

// A tile's one line (the human, 2026-12-24: "there's too much text on it").
const LINES: Record<GameRecord["id"], string> = {
  [GAME.id]: "Three questions, one clock.",
  [SUBSTRINGS.id]: "Find words that hold the letters.",
  [LETTER_VALUES.id]: "Match the weight of a word.",
};
const STEPS: Record<GameRecord["id"], readonly string[]> = { [GAME.id]: CLOCK_STEPS, [SUBSTRINGS.id]: GAME_2_STEPS, [LETTER_VALUES.id]: TILT_STEPS };

// A guest's run has no clock bar, so nothing says a question's time ran out away from the game.
const NO_TIME_UPS = 0;

// signInOpen: the sign-in form is open above, which then holds the page's one raised button and replaces the link to itself
// (docs/milestones/M20-design-rules-and-clean-up.md, answer 47). day: counts resets, so the states are read again on the new day.
export function FrontPage({ signInOpen, day, onDayOver }: { signInOpen: boolean; day: number; onDayOver: () => void }) {
  const { days, error } = useDays("guest", day, NO_TIME_UPS);
  const msToReset = days && frontTiles(days).msToReset;
  useEffect(() => {
    if (msToReset === null) return;
    const timer = setTimeout(onDayOver, msToReset);
    return () => clearTimeout(timer);
  }, [msToReset, onDayOver]);

  if (error) return <p role="alert">{error}</p>;
  if (!days) return <BannerSkeleton />;
  const { tiles, front, date } = frontTiles(days);
  return (
    <div className={styles.front}>
      {!signInOpen && <TopSignIn />}
      {/* The day, once for the page (the human, 2026-12-24: "it should be somewhere on the screen that shows one time"),
          and beside it when the next puzzles start. */}
      {date && (
        <p className={styles.when}>
          <span className={kit.chip}>{longDate(date)}</span>
          {tiles.length > 0 && <NextPuzzles key={msToReset} msToReset={msToReset!} />}
        </p>
      )}
      {tiles.length === 0 ? (
        // Offbeat's place says so, as Today's does (src/app/today-cards.tsx).
        <section id="offbeat" aria-label={GAME.name}>
          <NoPuzzleBanner msToReset={msToReset!} />
        </section>
      ) : (
        <div className={styles.tiles} data-count={tiles.length}>
          {tiles.map((tile, i) => (
            <GameTile key={tile.game.id} tile={tile} main={!signInOpen && i === front} />
          ))}
        </div>
      )}
      <Friends signInOpen={signInOpen} date={date} />
      <Live />
    </div>
  );
}

// Sign in, at the right end of the logo's line: in the shell's place beside the heading, where a detail page's Back goes
// (src/app/shell-page.tsx; globals.css, .page-back). The front page has no Back.
const NO_CHANGES = () => () => {};
function TopSignIn() {
  // The place is in the served page, so it is there once this runs in the browser; the server draws nothing.
  const place = useSyncExternalStore(NO_CHANGES, () => document.getElementById(PAGE_BACK), () => null);
  return place && createPortal(<ButtonLink href={SIGN_IN_HREF}>Sign in</ButtonLink>, place);
}

// main: this tile's way in is the page's one raised button.
function GameTile({ tile: { game, state, points }, main }: { tile: Tile; main: boolean }) {
  return (
    <section id={game.id === GAME.id ? "offbeat" : undefined} aria-label={game.name} className={styles.cell}>
      <div className={`${kit.card} ${styles.tile} ${gameColour(game.id)}`}>
        {/* The name across the tile's top, on the colour itself: not Today's band, whose look would be a strip of another
            colour (the human, 2026-12-24: "the color should kind of be the entire tile"). */}
        <div className={styles.head}>
          <Emblem game={game.id} />
          <h2>{game.name}</h2>
        </div>
        <FrontArt game={game.id} />
        <div className={styles.foot}>
          {state === "done" ? <BigScore points={points!} /> : <p className={styles.line}>{LINES[game.id]}</p>}
          <div className={styles.acts}>
            <ButtonLink
              href={game.path}
              transitionTypes={FORWARD}
              className={main ? `${kit.primary} ${styles.play} ${styles.main}` : styles.play}
              // Continue opens Offbeat's screen straight onto the run in play (src/app/to-play.ts).
              onClick={state === "going" && game.id === GAME.id ? markToPlay : undefined}
            >
              {TILE_BUTTON[state]}
            </ButtonLink>
            {state === "new" && <HowToPlay steps={STEPS[game.id]} />}
          </div>
        </div>
      </div>
    </section>
  );
}

// What an account adds, shown: a board as the Leaderboard draws it (src/app/leaderboard.tsx, Entries), a place, a face,
// a name and points, two rows in frames from the shop. A drawing, so it is for the eye only; the heading, the line and
// the link say it. The names and points are the mock's (docs/research/mocks/27c/build.mjs), nobody's: no player had
// one of the names on 2026-12-25 (the M27 ticket, 27c, Evidence). The frames are two whose art keeps to the row's own
// width: Botanical (the mock's first) and Ticket (the human, 2026-12-24: "the ticket and taped note can stay").
const BOARD: readonly { name: string; points: string; frame: FrameId | null }[] = [
  { name: "mossy", points: "412", frame: "botanical" },
  { name: "quietfox", points: "388", frame: null },
  { name: "dee", points: "351", frame: "ticket" },
  { name: "you?", points: "", frame: null },
];

function Friends({ signInOpen, date }: { signInOpen: boolean; date: string | null }) {
  const heading = useId();
  return (
    <section aria-labelledby={heading} className={styles.band}>
      <div className={styles.say}>
        <h2 id={heading}>Better with friends</h2>
        <p>Add your friends and see who won the day. Keep a streak, earn dabloons, and spend them on a frame for your name.</p>
        {!signInOpen && (
          <p>
            <ButtonLink href={SIGN_IN_HREF}>Sign in to see how your friends did</ButtonLink>
          </p>
        )}
      </div>
      <div aria-hidden="true" className={`${kit.card} ${styles.show}`}>
        <div className={kit.head}>
          <p className={styles.title}>Leaderboard</p>
          {date && <span className={kit.chip}>{dayText(date)}</span>}
        </div>
        <ol className={`${kit.rows} ${styles.rows}`}>
          {BOARD.map((row, i) => (
            <li key={row.name} {...framed(`${kit.row} ${kit.board}`, row.frame)}>
              <PlaceBadge place={i + 1} />
              <Avatar name={row.name} />
              <span className={`${kit.grow} ${styles.name}`}>{row.name}</span>
              <b>{row.points}</b>
              <FrameArt frame={row.frame} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// The live games, which need no account (the human, 2026-12-24: "You don't need to sign in, but you could"): the Live
// tab's own tiles and its card to join a room (src/app/live-games.tsx), under a heading and one line.
function Live() {
  const heading = useId();
  return (
    <section aria-labelledby={heading} className={styles.liveBand}>
      <div className={styles.say}>
        <h2 id={heading}>Friends over? Play live</h2>
        <p>Make a room, share the code, and play together on your phones.</p>
      </div>
      <LiveGames />
    </section>
  );
}

// Nothing to do at zero: the page's own timer moves it to the new day.
const NOTHING = () => {};

// When every game's next puzzle starts, once for the page, as the tiles carry no countdown of their own: a chip beside
// the day's.
function NextPuzzles({ msToReset }: { msToReset: number }) {
  const total = Math.ceil(useCountdown(msToReset, NOTHING) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <span role="timer" className={kit.chip}>
      Next puzzles in {Math.floor(total / (60 * 60))}:{two(Math.floor(total / 60) % 60)}:{two(total % 60)}
    </span>
  );
}
