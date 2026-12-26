"use client";

import { useCallback, useState } from "react";
import { Board } from "../board";
import { PAYLOAD_VERSION, changesThread, useBoardChannel } from "../board-channel";
import { Feed } from "../feed";
import { nameOf, usePlayer } from "../home";
import { LeaderboardCard } from "../leaderboard";
import { LiveStatus } from "../live-status";
import { useMinWidth } from "../min-width";
import { PlaceStrip } from "../place-strip";
import { SideColumn } from "../side-column";
import { TodayCards } from "../today-cards";
import styles from "../today.module.css";

// Each page's section, with what it needs from the player.
export function TodayTab() {
  const { player, timeUps } = usePlayer();
  return <Today username={player.username} name={nameOf(player)} timeUps={timeUps} />;
}

// Today (docs/milestones/M14-14a-2a-today.md): the games' cards, which link to their game screens (14a-2b; M16 16f-2),
// the one leaderboard card and the feed;
// from 768px the live board too (L42), and from 1200px the board and the card in the right column (SideColumn). The page listens to
// the board's channel for the feed's nudges (M08 8d, M11 11b); from 768px the board brings its own.
function Today({ username, name, timeUps }: { username: string; name: string; timeUps: number }) {
  const [runOver, setRunOver] = useState(false);
  const [commentsNudge, setCommentsNudge] = useState(0);
  const nudgeComments = useCallback(() => setCommentsNudge((n) => n + 1), []);
  const channel = useBoardChannel({
    joined: nudgeComments,
    changed: (message) => {
      if (message.v !== PAYLOAD_VERSION) console.error("board message with unknown version", message.v);
      if (changesThread(message, "feed")) nudgeComments();
    },
  });
  // Count resets: at midnight Pacific every section that shows a day starts again, from the server's new day (M11 H6).
  // The run itself is played on the game screen, which keeps a game in play to its end.
  const [day, setDay] = useState(0);
  const nextDay = useCallback(() => setDay((d) => d + 1), []);

  const wide = useMinWidth(768);

  return (
    <div className={styles.today}>
      <div className={styles.game}>
        <TodayCards day={day} timeUps={timeUps} onOver={setRunOver} onDayOver={nextDay} />
        {/* Read again when the day turns, a run times out or the player's run ends (M20 20n-6b). */}
        <PlaceStrip key={`place-${day}-${timeUps}-${runOver}`} />
      </div>
      {/* The circle is from 768px only: the feed is endless, so on phones the leaderboard card is off Today (M16 16f-5, the
          human's answer 19). */}
      {wide && (
        <SideColumn label="Your circle" inPlace className={styles.side}>
          <Board key={`board-${day}`} betterWithFriends={false} />
          <LeaderboardCard key={`card-${day}`} />
        </SideColumn>
      )}
      <div className={styles.feed}>
        <LiveStatus channel={channel} />
        <Feed key={`feed-${day}`} username={username} name={name} runOver={runOver} nudge={commentsNudge} />
      </div>
    </div>
  );
}
