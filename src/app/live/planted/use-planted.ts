"use client";

// A Planted match as its page holds it (docs/milestones/M36-36b-match.md, "How it runs"): what the player has typed and
// chosen in the step on screen, kept through every re-render and every new reply, and the end of the step's clock, when
// the page sends what there is so far, once, and then asks the server again, which closes the step PLANTED_GRACE_MS
// after the clock the player sees. Biggest Fan's page does the same (src/app/live/use-match.ts).
import { useCallback, useEffect, useRef, useState } from "react";
import { PLANTED_GRACE_MS } from "@/config/tunables";
import type { Move, PlantedView } from "@/live/planted/state";
import type { Room } from "../use-room";
import { emptyDraft, moveOf, type Draft } from "./play";

// How long after a clock's end the page asks again: at once, for a step that is watched (a review, the scores), which
// the server closes at that moment; just after the grace, for a step a player acts in; and once more, should a reply
// have come a moment early. As in src/app/live/use-match.ts, whose numbers these are.
const ASK_AFTER_MS = [60, PLANTED_GRACE_MS + 300, 2 * PLANTED_GRACE_MS + 1_000]; // docs/milestones/M33-33c-match.md, Numbers: the page's own timers

export function usePlanted(room: Room, match: PlantedView, me: number, arrived: number) {
  const { step, left } = match;
  const [held, setHeld] = useState({ step, draft: emptyDraft(match) });
  // A new step starts from nothing: React's "adjusting state when a prop changes"
  // (https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes).
  if (held.step !== step) setHeld({ step, draft: emptyDraft(match) });
  const draft = held.step === step ? held.draft : emptyDraft(match);
  const change = useCallback((to: Partial<Draft> | ((was: Draft) => Partial<Draft>)) => {
    setHeld((was) => ({ step: was.step, draft: { ...was.draft, ...(typeof to === "function" ? to(was.draft) : to) } }));
  }, []);

  // The newest match and draft, for the clock's end to read.
  const latest = useRef({ match, draft, room });
  useEffect(() => {
    latest.current = { match, draft, room };
  });
  // The step whose clock has ended here, and how many times the page has asked since.
  const ended = useRef({ step: 0, asked: 0 });
  useEffect(() => {
    if (left === null) return;
    const wait = Math.max(0, arrived + left - performance.now());
    const timers = ASK_AFTER_MS.map((after, n) =>
      setTimeout(() => {
        const now = latest.current;
        if (now.match.step !== step) return;
        if (ended.current.step !== step) {
          ended.current = { step, asked: 0 };
          const move = moveOf(now.match, me, now.draft);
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

  return { draft, change, send: (move: Move) => room.move(step, move) };
}

export type PlantedHold = ReturnType<typeof usePlanted>;
