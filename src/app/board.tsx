"use client";

// Friends today (docs/milestones/M07-friends-and-live-board.md, 7c; docs/milestones/M29-declutter.md): each friend, and an icon lit
// for every game they have finished today, on Today and the Friends tab. No points: those are the leaderboards' (the human,
// 2026-12-24: "the points should be in the friends leaderboard and the group leaderboard"). The whole row opens the
// friend's profile. It follows the player's own Realtime topic (src/app/board-channel.ts): a friend's finished run
// reads the board again. A friend who finishes Fragments or Tilt isn't announced to a player who hasn't finished it
// (M12 12d), so that icon waits for the next load.
import { useCallback, useEffect, useState } from "react";
import type { Board as BoardData } from "@/friends/board";
import { api, lastRead } from "@/lib/api-client";
import { latestOnly } from "@/lib/latest";
import { STATUS_VERSION, useBoardChannel, type StatusMessage } from "./board-channel";
import styles from "./board.module.css";
import { PlayedIcons } from "./game-icons";
import kit from "./kit.module.css";
import { LiveStatus } from "./live-status";
import { errorText } from "./messages";
import { PlayerCover, PlayerLink } from "./player-link";
import { Line, Skeleton } from "./skeleton";

// betterWithFriends: the words for a player with no friends, on the Friends tab, above Find a player; off on Today,
// where nothing stands in the invite link's place (docs/milestones/M17-profiles-and-friend-requests.md, 17c, answer 34).
export function Board({ betterWithFriends }: { betterWithFriends: boolean }) {
  const [board, setBoard] = useState<BoardData | null>(() => lastRead<{ board: BoardData }>("/api/board")?.board ?? null);
  const [error, setError] = useState<string | null>(null);
  // Refetches overlap (a friend finishing, a reconnect): only the newest answer is shown (M11 H6).
  const [latest] = useState(latestOnly);

  const load = useCallback(
    (reason?: "reconnect") =>
      latest(
        api<{ board: BoardData }>(`/api/board${reason ? `?reason=${reason}` : ""}`, { method: "GET" }),
        (r) => {
          setBoard(r.board);
          setError(null);
        },
        (err) => setError(errorText(err)),
      ),
    [latest],
  );
  useEffect(() => void load(), [load]);

  const channel = useBoardChannel({
    joined: (reason) => load(reason === "reconnect" ? "reconnect" : undefined),
    status: onStatus,
  });

  function onStatus(message: StatusMessage) {
    if (message.v !== STATUS_VERSION) console.error("board message with unknown version", message.v);
    if (message.v !== STATUS_VERSION || message.state === "finished") load();
  }

  return (
    <section aria-label="Friends today" className={kit.card}>
      <h2>Friends today</h2>
      <LiveStatus channel={channel} />
      {/* L31: friendlier, and for any game (round 3's wording, provisional per L32). */}
      {betterWithFriends && board && board.friends.length === 0 && (
        <>
          <h3>{BETTER_WITH_FRIENDS.title}</h3>
          <p>{BETTER_WITH_FRIENDS.text}</p>
        </>
      )}
      {board && board.friends.length > 0 && (
        <ul className={kit.rows}>
          {board.friends.map((f) => (
            <li key={f.username} className={`${kit.row} ${kit.opens} ${kit.board} ${styles.friend}`}>
              <PlayerLink name={f.name} username={f.username}>
                <PlayedIcons played={f.played} of={board.games} />
              </PlayerLink>
              <PlayerCover username={f.username} />
            </li>
          ))}
        </ul>
      )}
      {!board && !error && (
        <Skeleton label="Loading the live board">
          <Line />
        </Skeleton>
      )}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

// L31's wording (round 3's, provisional per L32), for a player with no friends yet, under the Friends tab's board.
const BETTER_WITH_FRIENDS = {
  title: "Plor is better with friends",
  text: "See how your friends did each day, talk about the puzzles, and compare scores every week, in whichever games you both play.",
};
