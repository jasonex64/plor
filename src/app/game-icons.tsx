import { OVERALL, type GameRecord } from "@/platform/game";
import { Emblem } from "./emblem";
import { gameName } from "./feed-logic";
import { gameColour } from "./game-colour";
import styles from "./game-icons.module.css";

// A game as an icon in place of its name (docs/milestones/M29-declutter.md; the human, 2026-12-24: "we need to have iconography
// for each of the individual daily games and just use that instead"): its emblem on its own colour, as on its card. off: a
// game not finished, drawn faint. Whatever holds it says the name for a screen reader; title shows it to a pointer.
export function GameIcon({ game, off = false }: { game: GameRecord["id"] | typeof OVERALL.id; off?: boolean }) {
  return (
    <span aria-hidden="true" title={game === OVERALL.id ? OVERALL.name : gameName(game)} className={`${styles.icon} ${gameColour(game) ?? styles.overall} ${off ? styles.off : ""}`}>
      <Emblem game={game} />
    </span>
  );
}

// The games a player has finished on a day, read as one picture: "Finished Offbeat, Tilt". of: every game to show, the ones
// not finished faint (Friends today); without it only the finished ones show (a comment). id: for the feed's article names.
export function PlayedIcons({ played, of = played, id }: { played: readonly GameRecord["id"][]; of?: readonly GameRecord["id"][]; id?: string }) {
  return (
    <span id={id} role="img" aria-label={played.length === 0 ? "No game finished yet" : `Finished ${played.map(gameName).join(", ")}`} className={styles.icons}>
      {of.map((game) => (
        <GameIcon key={game} game={game} off={!played.includes(game)} />
      ))}
    </span>
  );
}
