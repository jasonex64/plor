"use client";

// A game for a visitor with no account: the bare game and a way to sign in, nothing else (docs/milestones/M18-guest-play.md,
// Design, "What a guest can reach"). Its Start runs Cloudflare's bot check first and starts the run with the token it yields
// (Design, "The bot check"; answers 8 and 16): the check itself, and how its script is loaded, is src/app/bot-check.tsx.
import { useCallback, useState } from "react";
import { BACK } from "./slide";
import { useBotCheck } from "./bot-check";
import { ButtonLink } from "./button-link";
import { Game } from "./game";
import { SubstringsScreen } from "./substrings";
import { TiltGame } from "./tilt";
import styles from "./offbeat.module.css";
import { GAME } from "@/platform/game";
import { SIGN_IN_HREF } from "./sign-in-open";

export type GuestGameName = "offbeat" | "substrings" | "letter-values";

// game: which of the games this page plays; the widget and the way back to sign-in are the same.
export function GuestGame({ siteKey, game }: { siteKey: string; game: GuestGameName }) {
  const { botCheck, widget } = useBotCheck(siteKey);
  const [playing, setPlaying] = useState(false);
  const [gameDay, setGameDay] = useState(0);
  const nextDay = useCallback((inPlay: boolean) => {
    if (!inPlay) setGameDay((d) => d + 1);
  }, []);

  return (
    <div className={styles.screen}>
      <p className={styles.back} hidden={playing}>
        <ButtonLink href={SIGN_IN_HREF} transitionTypes={BACK}>
          Sign in
        </ButtonLink>
      </p>
      {game === "offbeat" ? (
        <section id="offbeat" aria-label={GAME.name} className={styles.game}>
          <Game key={`game-${gameDay}`} family="guest" botCheck={botCheck} onOver={() => {}} onDayOver={nextDay} onPlaying={setPlaying} />
        </section>
      ) : game === "letter-values" ? (
        <TiltGame family="guest" botCheck={botCheck} onPlaying={setPlaying} />
      ) : (
        <SubstringsScreen family="guest" botCheck={botCheck} onPlaying={setPlaying} />
      )}
      {widget}
    </div>
  );
}
