"use client";

// The end of a match (docs/milestones/M33-favorites-live-game.md, "The match", 11; docs/research/mocks/33a/favorites-scribble.html,
// enterEnd): the final scores with the winner crowned, who read whom best, everyone's real lists, and for the host Play
// again and Return to lobby.
import { useState } from "react";
import type { Rank } from "@/live/favorites/rules";
import type { MatchView } from "@/live/favorites/state";
import type { LiveRoom } from "@/live/state";
import { CROWN, Outline } from "./crayon";
import { SHEET, crayonEdge, crayonWax } from "./crayon-lines";
import { minus } from "./match-play";
import { Chip, Face, RankChip, c, useTable } from "./match-parts";
import { Btn } from "./parts";
import type { Room } from "./use-room";
import styles from "./live.module.css";

export function End({ live, room, match }: { live: LiveRoom; room: Room; match: MatchView }) {
  const { me, colourOf, nameOf, seatName } = useTable();
  const order = [...match.players].sort((a, b) => b.score - a.score);
  const [picked, setPicked] = useState<number | null>(null);
  const open = picked ?? order[0].id;
  const lists = match.end?.lists.find((l) => l.player === open)?.lists ?? [];
  const best = match.end?.best;
  const host = live.players.find((p) => p.id === live.hostId);
  return (
    <section className={styles.screen} aria-label="End">
      <div className={styles.endcols}>
        <div className={styles.endcol}>
          <h2 className={styles.title}>Final scores</h2>
          <ol className={styles.board}>
            {order.map((p, i) => {
              const place = 1 + order.filter((o) => o.score > p.score).length;
              return (
                // docs/research/mocks/33a/favorites-scribble.html, enterEnd: each line comes in 130 ms after the one above.
                <li key={p.id} className={c("brow", "rough")} style={{ animationDelay: `${i * 130}ms` }}>
                  <Outline fill={place === 1 ? crayonWax(p.colour) : SHEET} stroke={crayonEdge(p.colour)} still /* docs/research/mocks/33a/favorites-scribble.html, enterEnd */ />
                  {place === 1 && (
                    <span className={styles.crown}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d={CROWN} />
                      </svg>
                      <span className={styles.vh}>Winner</span>
                    </span>
                  )}
                  <span className={styles.place}>{place}</span>
                  <Face id={p.id} />
                  <span className={styles.bn}>{seatName(p.id)}</span>
                  <Chip label={`score ${p.score}`}>{minus(p.score)}</Chip>
                </li>
              );
            })}
          </ol>
          <p className={styles.hint}>{best ? `Best read: ${seatName(best.reader)} on ${best.writer === me ? "you" : nameOf(best.writer)}.` : ""}</p>
        </div>
        <div className={styles.endcol}>
          <h2 className={styles.title}>Real lists</h2>
          <div className={styles.revtabs} role="tablist" aria-label="Whose lists">
            {order.map((p) => (
              <button key={p.id} type="button" role="tab" className={styles.revtab} aria-selected={p.id === open} aria-label={`${seatName(p.id)}: real lists`} onClick={() => setPicked(p.id)}>
                <Face id={p.id} />
              </button>
            ))}
            <span className={styles.revname}>{open === me ? "Yours" : `${nameOf(open)}'s`}</span>
          </div>
          <div className={styles.revlists} key={open}>
            {lists.map((list, k) => (
              <div key={k} className={c("rev", "rough")}>
                <Outline fill={crayonWax(colourOf(open))} stroke={crayonEdge(colourOf(open))} sw={3.4} still /* docs/research/mocks/33a/favorites-scribble.html, enterEnd */ />
                <h3>{list.category}</h3>
                <ol>
                  {list.items.map((text, i) => (
                    // docs/research/mocks/33a/favorites-scribble.html, enterEnd: a list 120 ms after the one before, a line 140 ms.
                    <li key={i} style={{ animationDelay: `${k * 120 + i * 140}ms` }}>
                      <RankChip rank={(i + 1) as Rank} />
                      <span>{text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.endactions}>
        {live.me === live.hostId ? (
          <>
            <Btn main onClick={() => void room.start()}>
              Play again
            </Btn>
            <Btn onClick={() => void room.toLobby()}>Return to lobby</Btn>
          </>
        ) : (
          <p className={styles.waiting}>Waiting for {host ? host.name : "a host"}</p>
        )}
      </div>
    </section>
  );
}
