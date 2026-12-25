"use client";

// A match as its page holds it (docs/milestones/M33-33c-match.md, "How it runs", 4 and 6): what the player has typed and
// chosen in the step on screen, kept through every re-render and every new reply, and the end of the step's clock, when the
// page sends what there is so far, once, and then asks the server again, which closes the step
// FAVORITES_GRACE_MS after the clock the player sees.
import { useCallback, useEffect, useRef, useState } from "react";
import { FAVORITES_GRACE_MS } from "@/config/tunables";
import type { MatchView, Move } from "@/live/favorites/state";
import { emptyDraft, lastMove, type Draft } from "./match-play";
import type { Room } from "./use-room";

// What a draft belongs to: a step, or a whole trick, whose every turn is a step of its own, so a card raised before the
// player's turn is still raised when it comes.
const draftKey = (match: MatchView): string => (match.phase === "trick" ? `trick ${match.round}.${match.trick}` : `step ${match.step}`);

// How long after a clock's end the page asks again: at once, for a watched step, which the server closes at that moment;
// just after the grace, for a step a player acts in; and once more, should a reply have come a moment early. The pads are
// this page's own, each under the room's 10 s poll (docs/milestones/M33-33b-rooms.md, Numbers).
const ASK_AFTER_MS = [60, FAVORITES_GRACE_MS + 300, 2 * FAVORITES_GRACE_MS + 1_000]; // docs/milestones/M33-33c-match.md, Numbers: the page's own timers

export function useMatch(room: Room, match: MatchView, me: number, arrived: number) {
  const key = draftKey(match);
  const [held, setHeld] = useState({ key, draft: emptyDraft() });
  // A new step starts from nothing: React's "adjusting state when a prop changes"
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  if (held.key !== key) setHeld({ key, draft: emptyDraft() });
  const draft = held.key === key ? held.draft : emptyDraft();
  const change = useCallback((to: Partial<Draft> | ((was: Draft) => Partial<Draft>)) => {
    setHeld((was) => ({ key: was.key, draft: { ...was.draft, ...(typeof to === "function" ? to(was.draft) : to) } }));
  }, []);

  // The newest match and draft, for the clock's end to read.
  const latest = useRef({ match, draft, room });
  useEffect(() => {
    latest.current = { match, draft, room };
  });
  // The step whose clock has ended here, and how many times the page has asked since.
  const ended = useRef({ step: 0, asked: 0 });
  const { step, left } = match;
  useEffect(() => {
    if (left === null) return;
    const wait = Math.max(0, arrived + left - performance.now());
    const timers = ASK_AFTER_MS.map((after, n) =>
      setTimeout(() => {
        const now = latest.current;
        if (now.match.step !== step) return;
        if (ended.current.step !== step) {
          ended.current = { step, asked: 0 };
          const move = lastMove(now.match, me, now.draft);
          // A move's reply is the room, so it asks as well.
          if (move) return void now.room.move(step, move);
        }
        // Each reply that still shows this step sets these timers again: no more asks than there are waits.
        if (ended.current.asked > n) return;
        ended.current.asked++;
        now.room.retry();
      }, wait + after),
    );
    return () => timers.forEach(clearTimeout);
  }, [step, left, arrived, me]);

  return { draft, change, send: (move: Move) => room.move(match.step, move) };
}

export type MatchHold = ReturnType<typeof useMatch>;
