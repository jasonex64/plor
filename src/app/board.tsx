"use client";

// The live board (docs/milestones/M07-friends-and-live-board.md, 7c): friends' runs today, updated over the player's
// own Realtime topic (src/app/board-channel.ts). On Offbeat a friend shows their question and points as they play
// (docs/milestones/M23-23d-the-screens.md, answer 47). On Fragments and Tilt, until the player's own run is over, a friend shows only
// whether they've started (M12 12d), then their round or guess, and their score once both have finished: the HTTP board gives it once
// the player's own run is over, so nothing reaches the page early. So do reactions on runs (M08 8b), which the player can add
// to friends' runs from then on. The same channel carries nudges that comments or
// reactions changed (8d), with no content: the page refetches over HTTP, which decides what the player may see. The
// feed, on Today, listens to the channel itself (src/app/home.tsx). Each game has its own board (M16 16f-6): Offbeat's
// as above, and Fragments', where a friend's opened row shows "On round k of n" and, once they and the player have both
// finished, the row their score, and never their words. A row is closed until tapped (M25 25a; FriendRow, below). The board is a game's alone when its page names one, and otherwise has the game switch
// (answers 56 and 57).
import { useCallback, useEffect, useState } from "react";
import type { Board as BoardData, BoardFriend } from "@/friends/board";
import type { BoardGame } from "@/friends/leaderboard";
import { api } from "@/lib/api-client";
import { latestOnly } from "@/lib/latest";
import { choose } from "@/reactions/choose";
import type { Emoji } from "@/reactions/reactions";
import {
  PAYLOAD_VERSION,
  STATUS_VERSION,
  useBoardChannel,
  type ChangedMessage,
  type StatusMessage,
} from "./board-channel";
import { Avatar } from "./avatar";
import { ButtonLink } from "./button-link";
import { useOpen } from "./open";
import { ordinal } from "./ordinal";
import styles from "./board.module.css";
import kit from "./kit.module.css";
import { gameColour } from "./game-colour";
import { gameName } from "./feed-logic";
import { LiveStatus } from "./live-status";
import { errorText } from "./messages";
import { pointsText } from "./game";
import { GameSwitch } from "./leaderboard";
import { ReactMenu, Reactions, reactionText } from "./reactions";
import { GAME_ID, LETTER_VALUES } from "@/platform/game";
import { Line, Skeleton } from "./skeleton";
import { useHeldChanges, useUndo } from "./undo";

function reacted(board: BoardData | null, change: { friend: string; emoji: Emoji | null }): BoardData | null {
  if (!board) return board;
  return {
    ...board,
    friends: board.friends.map((f) => (f.username === change.friend && f.reactions ? { ...f, reactions: choose(f.reactions, change.emoji) } : f)),
  };
}

// betterWithFriends: the words for a player with no friends, on the Friends tab, above Find a player; off on Today,
// where nothing stands in the invite link's place (docs/milestones/M17-profiles-and-friend-requests.md, 17c, answer 34).
// game: the game this board is for, with no switch (Today follows its front card, or has one game); otherwise the
// player picks, from the games with a day today, and the board opens on initial, Offbeat if none.
export function Board({
  username,
  betterWithFriends,
  game,
  initial = GAME_ID,
}: {
  username: string;
  betterWithFriends: boolean;
  game?: BoardGame;
  initial?: BoardGame;
}) {
  const [chosen, setChosen] = useState<BoardGame>(initial);
  const shown = game ?? chosen;
  const [loaded, setBoard] = useState<BoardData | null>(null);
  // Another game's board is no answer for this one: it shows as loading until its own comes.
  const board = loaded?.game === shown ? loaded : null;
  // A reaction on a friend's run shows at once while it's held for Undo and sent
  // (docs/milestones/M14-14b-6-feel-and-polish.md, 14b-6b).
  const [shownBoard, showReaction] = useHeldChanges(board, reacted);
  const gameChoices = loaded?.games ?? [];
  const [error, setError] = useState<string | null>(null);
  const undo = useUndo();
  // Refetches overlap (nudges, a reconnect, a reaction): only the newest answer is shown (M11 H6).
  const [latest] = useState(latestOnly);

  const load = useCallback(
    (reason?: "reconnect") =>
      latest(
        api<{ board: BoardData }>(`/api/board?${reason ? `reason=${reason}&` : ""}game=${shown}`, { method: "GET" }),
        (r) => {
          setBoard(r.board);
          // A day with only one game: opened on the other, the board moves to the one there is.
          setChosen((c) => (r.board.games.includes(c) || r.board.games.length !== 1 ? c : r.board.games[0]));
          setError(null);
        },
        (err) => setError(errorText(err)),
      ),
    [latest, shown],
  );
  useEffect(() => void load(), [load]);

  const channel = useBoardChannel({
    joined: (reason) => load(reason === "reconnect" ? "reconnect" : undefined),
    status: onStatus,
    changed: onChanged,
  });

  function onChanged(message: ChangedMessage) {
    if (message.v !== PAYLOAD_VERSION) {
      console.error("board message with unknown version", message.v);
      load();
      return;
    }
    // Reactions on runs are shown only once the player's own run today is over (src/friends/board.ts).
    if (message.type === "run_reactions_changed" && board?.finished && message.puzzleDate === board.date) load();
  }

  function onStatus(message: StatusMessage) {
    if (message.v !== STATUS_VERSION) {
      console.error("board message with unknown version", message.v);
      load();
      return;
    }
    // Another game's run says nothing about this board.
    if (!board || message.puzzleDate !== board.date || message.gameId !== board.game) return;
    // The player's own run ended: Fragments' scores may now be shown.
    if (message.username === username) {
      if (message.state === "finished" && !board.finished) load();
      return;
    }
    // A friend finished on Fragments: fetch their score. Only a player who has finished is told (M12 12d), so this page's
    // own refetch for that may still be on its way. Offbeat's message holds the points;
    // once the player has finished too, the places have changed (M25 25a), so the board is read again.
    if (message.state === "finished" && (board.questions === null || board.finished)) {
      load();
      return;
    }
    setBoard({
      ...board,
      friends: board.friends.map((f) =>
        f.username === message.username ? { ...f, state: message.state, question: message.question, ...(board.questions === null ? {} : { points: message.points ?? 0 }) } : f,
      ),
    });
  }

  // Once sent, the board is loaded again before the shown reaction is let go, so nothing flickers.
  // Only a friend whose run shows reactions has the buttons.
  function react(friend: BoardFriend, emoji: Emoji | null) {
    const day = board!.date;
    const held = undo.hold({
      key: `run ${friend.username}`,
      text: reactionText(friend.reactions!, emoji),
      failed: "Your reaction wasn't saved",
      send: (keepalive) => api("/api/reactions", { method: "POST", body: { game: board!.game, date: day, target: { type: "run", userId: friend.userId }, emoji }, keepalive }),
    });
    showReaction({ friend: friend.username, emoji }, held.then((sent) => (sent ? load() : undefined)));
  }

  return (
    <section aria-label="Friends today" className={`${kit.card} ${gameColour(shown) ?? ""}`}>
      <h2>Friends today</h2>
      <LiveStatus channel={channel} />
      {/* The games with a day today, when the page doesn't name one and there are two (answers 56 and 57). */}
      {game === undefined && gameChoices.length > 1 && (
        <GameSwitch choices={gameChoices.map((id) => ({ id, name: gameName(id) }))} value={shown} onChange={setChosen} />
      )}
      {shownBoard?.reactionsOnMine && shownBoard.reactionsOnMine.counts.length > 0 && (
        // Read once, as the group's name: "Reactions on your run, 😂 1" (docs/milestones/M14-14b-23-small-jumps-and-finds.md, answer 6).
        <p>
          <span aria-hidden>Reactions on your run: </span>
          <Reactions reactions={shownBoard.reactionsOnMine} name="Reactions on your run" />
        </p>
      )}
      {/* L31: friendlier, and for any game (round 3's wording, provisional per L32). */}
      {betterWithFriends && shownBoard && shownBoard.friends.length === 0 && (
        <>
          <h3>{BETTER_WITH_FRIENDS.title}</h3>
          <p>{BETTER_WITH_FRIENDS.text}</p>
        </>
      )}
      {/* A row is the avatar, the name cut on one line and the points as a chip; the whole row opens the rest (M25 25a). */}
      {shownBoard && shownBoard.friends.length > 0 && (
        <ul className={kit.rows}>
          {shownBoard.friends.map((f) => (
            <FriendRow key={f.username} friend={f} game={shownBoard.game} rounds={shownBoard.rounds} questions={shownBoard.questions} onReact={(emoji) => react(f, emoji)} />
          ))}
        </ul>
      )}
      {!shownBoard && !error && (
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

// A friend's row (docs/milestones/M25-less-on-the-page.md, 25a; the human's answers 4 to 6 and 12): closed, the name and
// the points, or a short word where there are none; the whole row is the control that opens the rest under it: how the run
// stands, the place today, the reactions used and the ⋯ to react (M14 14b-13, answer 3), and the way to the friend's
// profile, as the name is no link here. A native <details>, as the kit's row that opens, so it works by tap and keyboard and
// says whether it is open; the rest is drawn only while open, and closed again on each visit (open.ts).
function FriendRow({
  friend: f,
  game,
  rounds,
  questions,
  onReact,
}: {
  friend: BoardFriend;
  game: BoardGame;
  rounds: number | null;
  questions: number | null;
  onReact: (emoji: Emoji | null) => void;
}) {
  const [open, setOpen] = useOpen();
  const standing = stands(f, game, rounds, questions);
  return (
    <li className={`${kit.row} ${kit.board}`}>
      <details className={styles.friend} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary>
          <Avatar name={f.name} />
          <span className={styles.name}>{f.name}</span>
          <span className="sr-only">:</span> <FadeIn value={brief(f, questions)} className={`${kit.chip} ${styles.status}`} />
        </summary>
        {open && (
          <div className={styles.rest}>
            {standing && <p>{standing}</p>}
            {f.place && (
              <p>
                {ordinal(f.place.place)} of {f.place.of}
              </p>
            )}
            {f.reactions && (
              <div className={styles.react}>
                <Reactions reactions={f.reactions} />
                <ReactMenu label={`React to ${f.name}'s run`} reactions={f.reactions} onReact={onReact} />
              </div>
            )}
            <ButtonLink href={`/u/${f.username}`}>Profile</ButtonLink>
          </div>
        )}
      </details>
    </li>
  );
}

// The closed row's chip: the points where the board has them (a clock day's from the first answer, answer 47; the other
// games' once both have finished), and otherwise one short word.
function brief(f: BoardFriend, questions: number | null): string {
  if (f.score !== null) return pointsText(f.score);
  if (questions !== null && f.state !== "not_started") return pointsText(f.points ?? 0);
  if (f.state === "playing") return "Playing";
  if (f.state === "started") return "Started";
  if (f.state === "finished") return "Finished";
  return "Not yet";
}

// How the run stands, in the opened row: on Tilt, which guess they are on. rounds: Fragments' rounds today, which a friend's round is counted against; null
// on Offbeat's board, which has questions. questions: a day on a clock's questions.
function stands(f: BoardFriend, game: BoardGame, rounds: number | null, questions: number | null): string | null {
  if (f.state === "not_started") return null;
  if (f.state === "started") return "You'll see how it's going once you finish";
  if (f.state === "finished") return "Finished";
  if (questions !== null) return `Question ${f.question} of ${questions}`;
  if (game === LETTER_VALUES.id) return `On guess ${f.question}`;
  return rounds === null ? `Question ${f.question}` : `On round ${f.question} of ${rounds}`;
}

// A friend's status that fades in each time it changes, not when the board first shows it (docs/milestones/
// M20-design-rules-and-clean-up.md, answers 57 and 59): only the chip moves, so a reaction menu open on the row stays
// open. Keyed by how often it has changed, so each change plays the fade again. The state follows the value as React's
// "adjusting some state when a prop changes" does, in render.
function FadeIn({ value, className }: { value: string; className: string }) {
  const [shown, setShown] = useState(value);
  const [changes, setChanges] = useState(0);
  if (value !== shown) {
    setShown(value);
    setChanges((n) => n + 1);
  }
  return (
    <span key={changes} className={changes > 0 ? `${className} ${kit.fade}` : className}>
      {value}
    </span>
  );
}
