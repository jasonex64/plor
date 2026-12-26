"use client";

// The host's settings, in the lobby (docs/milestones/M33-33c-match.md, Host settings): five choices the host changes and
// everybody else sees as they are, live, in one quiet line. Not in the mock: drawn from its label and field, all five
// the same size.
import { useState } from "react";
import { FAVORITES_STACK_PAY } from "@/config/tunables";
import type { Objective } from "@/live/favorites/rules";
import type { Settings } from "@/live/favorites/state";
import { Dropdown } from "../dropdown";
import { Outline } from "./crayon";
import { SHEET } from "./crayon-lines";
import { KINDS, c } from "./match-parts";
import styles from "./live.module.css";

type Name = keyof Settings;
// Each setting's name and its choices' words, the default first as the ticket's table has them.
const WORDS: { [K in Name]: { label: string; choices: Record<Settings[K], string> } } = {
  timer: { label: "Timer", choices: { normal: "Normal", slow: "Slow", fast: "Fast" } },
  double: { label: "Double", choices: { on: "On", off: "Off" } },
  round2: {
    label: "Round 2",
    choices: { last: "Last place picks", random: "Random", middle: KINDS.middle.tag, worst: KINDS.worst.tag, odd: KINDS.odd.tag, pairs: KINDS.pairs.tag },
  },
  final: { label: "Final", choices: { big: "Big", small: "Small", off: "Off" } },
  categories: { label: "Categories", choices: { mix: "Mix", plor: "Plor's only" } },
};
// What a choice does, in a line, for the one the host last changed (the ticket's table, "What it does").
const top = (pay: readonly number[]) => pay[pay.length - 1];
const NOTES: { [K in Name]: Partial<Record<Settings[K], string>> } = {
  timer: { normal: "The usual clock on every step.", slow: "Half as long again on every step.", fast: "Less time on every step." },
  double: { on: "Once a round, a card can count double, or cost you if it loses.", off: "Nobody can call Double." },
  round2: { last: "Whoever is last after round 1 picks round 2's goal.", random: "Round 2's goal is drawn by chance." },
  final: { big: `The Stack pays up to ${top(FAVORITES_STACK_PAY.big)}.`, small: `The Stack pays up to ${top(FAVORITES_STACK_PAY.small)}.`, off: "No final: the match ends after round 2." },
  categories: { mix: "Players write half the categories.", plor: "Nobody writes categories: all are Plor's." },
};
// The line for a choice: its own, or for a goal the host has set for round 2, the goal's.
function noteFor(name: Name, settings: Settings): string {
  const own = (NOTES[name] as Record<string, string | undefined>)[settings[name]];
  if (own) return own;
  const goal = KINDS[settings.round2 as Objective];
  return `Round 2 is ${goal.tag}. ${goal.sub}`;
}
// In the order shown: the three with short choices first, which share a line on a phone.
const NAMES: Name[] = ["timer", "double", "final", "round2", "categories"];

export function HostSettings({ settings, hosting, onChange }: { settings: Settings; hosting: boolean; onChange: (settings: Settings) => Promise<boolean> }) {
  // What the host has just chosen, until the room answers with it; and the setting last changed, whose line shows.
  const [sent, setSent] = useState<Settings | null>(null);
  const [last, setLast] = useState<Name | null>(null);
  const now = sent ?? settings;
  const set = async (name: Name, value: string) => {
    const next = { ...now, [name]: value } as Settings;
    setSent(next);
    setLast(name);
    await onChange(next);
    setSent((was) => (was === next ? null : was));
  };
  if (!hosting) {
    return (
      <dl className={styles.settled} aria-label="Game settings">
        {NAMES.map((name) => (
          <div key={name}>
            <dt>{WORDS[name].label}</dt>
            <dd>{(WORDS[name].choices as Record<string, string>)[now[name]]}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <div className={styles.settings} role="group" aria-label="Game settings">
      {NAMES.map((name) => {
        const words = WORDS[name].choices as Record<string, string>;
        return (
          <div key={name} className={styles.label}>
            <span aria-hidden="true">{WORDS[name].label}</span>
            <span className={c("field", "rough")}>
              <Outline fill={SHEET} />
              <Dropdown
                label={WORDS[name].label}
                value={now[name] as string}
                choices={Object.keys(words).map((choice) => ({ value: choice, name: words[choice] }))}
                onPick={(value) => void set(name, value)}
              />
            </span>
          </div>
        );
      })}
      <p className={styles.note} role="status">
        {last ? noteFor(last, now) : ""}
      </p>
    </div>
  );
}
