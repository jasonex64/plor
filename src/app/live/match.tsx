"use client";

// A match in a room's page (docs/milestones/M33-33c-match.md, 33c-2): the step the server says, drawn as the fourth mock
// draws it (docs/research/mocks/33a/favorites-scribble.html). Before the cards a screen each for writing, picking and
// answering; then the table; then the end. Whoever watches sees it all, without controls.
import type { ReactNode } from "react";
import type { MatchView } from "@/live/favorites/state";
import type { LiveRoom } from "@/live/state";
import { Answer, Pick, Write } from "./match-before";
import { End } from "./match-end";
import { clockTotal, isActed } from "./match-play";
import { TableProvider, Timer } from "./match-parts";
import { Play, TABLE_PHASES } from "./match-table";
import { useMatch } from "./use-match";
import type { Room } from "./use-room";

// Whether a step is one the table shows, where a wide window puts the page's header in the player's own row.
export const atTable = (match: MatchView | null): boolean => match !== null && (TABLE_PHASES as readonly string[]).includes(match.phase);

export function Match({ live, room, match, arrived, inbar, controls }: { live: LiveRoom; room: Room; match: MatchView; arrived: number; inbar: boolean; controls: ReactNode }) {
  const hold = useMatch(room, match, live.me, arrived);
  const { phase } = match;
  const timer = isActed(phase) ? (
    <Timer left={match.left ?? 0} arrived={arrived} total={clockTotal(phase, match.settings.timer)} off={false} />
  ) : (
    <Timer left={0} arrived={arrived} total={0} off />
  );
  return (
    <TableProvider value={{ me: live.me, players: match.players, drawings: room.drawings }}>
      {phase === "write" ? (
        <Write match={match} hold={hold} timer={timer} />
      ) : phase === "pick" ? (
        <Pick match={match} hold={hold} timer={timer} />
      ) : phase === "answer" ? (
        <Answer match={match} hold={hold} timer={timer} />
      ) : phase === "end" ? (
        <End live={live} room={room} match={match} />
      ) : (
        <Play live={live} room={room} match={match} arrived={arrived} hold={hold} timer={timer} inbar={inbar} controls={controls} />
      )}
    </TableProvider>
  );
}
