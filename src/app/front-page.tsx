"use client";

// The signed-out front page's own part (docs/milestones/M27-front-page.md, 27b; the mock the human said "Yes, you can build
// it" to, docs/research/mocks/27a/d-tidied.html): the day, once; a tile for each game with a day, the game's colour all over,
// its name across the top, a picture, one line and the way in; then what an account adds and when the next puzzles start.
// The tiles read the visitor's own guest runs, as Today's cards read a player's (src/app/today-cards.tsx).
import { useEffect, useId } from "react";
import { GAME, GAMES, LETTER_VALUES, SUBSTRINGS, type GameRecord } from "@/platform/game";
import { ButtonLink } from "./button-link";
import { useCountdown } from "./countdown";
import { FrontArt } from "./front-art";
import { TILE_BUTTON, frontTiles, type Tile } from "./front-tiles";
import { Emblem } from "./emblem";
import { BannerSkeleton, BigScore, NoPuzzleBanner, longDate } from "./banner";
import { gameColour } from "./game-colour";
import { GameIcon } from "./game-icons";
import { CLOCK_STEPS, GAME_2_STEPS, HowToPlay, TILT_STEPS } from "./how-to-play";
import kit from "./kit.module.css";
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
      {/* The day, once for the page (the human, 2026-12-24: "it should be somewhere on the screen that shows one time"). */}
      {date && <p className={`${kit.chip} ${styles.date}`}>{longDate(date)}</p>}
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
      <div className={styles.under}>
        <Friends signInOpen={signInOpen} />
        {tiles.length > 0 && <NextPuzzles key={msToReset} msToReset={msToReset!} />}
      </div>
    </div>
  );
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

// What an account adds, shown: friends' rows as Friends today draws them, a face and the games played, with no names and no
// points (docs/milestones/M29-declutter.md). A drawing, so it is for the eye only; the heading and the link say it.
function Friends({ signInOpen }: { signInOpen: boolean }) {
  const heading = useId();
  return (
    <section aria-labelledby={heading} className={`${kit.card} ${styles.friends}`}>
      <h2 id={heading}>Better with friends</h2>
      <ul aria-hidden="true" className={styles.rows}>
        {[GAMES, [GAME, SUBSTRINGS]].map((played, i) => (
          <li key={i}>
            <span className={styles.face} />
            <span className={styles.name} />
            <span className={styles.icons}>
              {played.map((game) => (
                <GameIcon key={game.id} game={game.id} />
              ))}
            </span>
          </li>
        ))}
      </ul>
      {!signInOpen && (
        <p className={styles.signIn}>
          <ButtonLink href={SIGN_IN_HREF}>Sign in to see how your friends did</ButtonLink>
        </p>
      )}
    </section>
  );
}

// Nothing to do at zero: the page's own timer moves it to the new day.
const NOTHING = () => {};

// When every game's next puzzle starts, once for the page, as the tiles carry no countdown of their own.
function NextPuzzles({ msToReset }: { msToReset: number }) {
  const heading = useId();
  const total = Math.ceil(useCountdown(msToReset, NOTHING) / 1000);
  const two = (n: number) => String(n).padStart(2, "0");
  return (
    <section aria-labelledby={heading} className={kit.card}>
      <h2 id={heading}>Next puzzles in</h2>
      <p role="timer" className={styles.clock}>
        {Math.floor(total / (60 * 60))}:{two(Math.floor(total / 60) % 60)}:{two(total % 60)}
      </p>
      <p className={styles.note}>Midnight Pacific, every day.</p>
    </section>
  );
}
