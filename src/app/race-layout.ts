// Where a week's race goes on the leaderboard graph (docs/milestones/M14-14b-14-leaderboard-graph.md): its lines,
// end labels, gridlines and day names, from the players' points and the graph's size. Every size is the approved
// mockup's (the ticket's Numbers) unless its comment names an answer.

// A player's points on each of the week's days that are over, Monday first; name is "You" for the viewer.
export type RacePlayer = { key: string; name: string; you: boolean; daily: number[] };

export type RaceInput = {
  // Ranked as the board ranks them: the first leads.
  players: RacePlayer[];
  // How many of the week's days are over, 1 to 7; hidden, those the viewer is still playing (answer 28).
  days: number;
  hidden: number[];
  picked: string | null;
  width: number;
  height: number;
  // From 768px: the days' three-letter names.
  long: boolean;
  // The graph's text size in px: 12 at the browser's default, bigger when the player's text size is (0.75rem; 14b-17).
  text: number;
  // A text's width in px at that size in the given weight.
  measure: (text: string, weight: number) => number;
};

// Plot margins, docs/milestones/M14-14b-14-leaderboard-graph.md, Numbers: "12 top, 26 bottom; left 26 … right 14".
const TOP = 12, BOTTOM = 26, LEFT = 26, RIGHT = 14;
// The axis numbers' gap to the plot, and the end labels' to the last day's line
// (docs/milestones/M14-14b-14-leaderboard-graph.md, Numbers: "its 6px gap", "13 right of the end").
const AXIS_GAP = 6, LABEL_GAP = 13;
// End labels: at least this far apart, with a tick back to the dot once moved further than TICK_FROM
// (docs/milestones/M14-14b-14-leaderboard-graph.md, Numbers: "14 apart at least; tick when more than 4 from the dot").
const LABEL_STEP = 14, TICK_FROM = 4;
// Answer 29: 1, 2, 2.5 or 5 × 10ⁿ, at most 4 steps above 0.
const STEPS = [1, 2, 2.5, 5], MOST_STEPS = 4;
// Answer 30.
const NAME_MAX = 10;
const SHORT_DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const LONG_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function gridStep(max: number): number {
  // The 10ⁿ of answer 29.
  for (let scale = 1; ; scale *= 10) {
    for (const step of STEPS) if (Math.ceil(max / (step * scale)) <= MOST_STEPS) return step * scale;
  }
}

export function shortName(name: string): string {
  const chars = [...name];
  return chars.length > NAME_MAX ? `${chars.slice(0, NAME_MAX).join("")}…` : name;
}

export function running(daily: number[]): number[] {
  let sum = 0;
  return daily.map((points) => (sum += points));
}

export type Role = "you" | "found" | "other";
type Point = { x: number; y: number };

// The graph's short description: who leads, and where you stand (WAI Complex Images, "Overview"). A friends board for a
// week before the viewer joined doesn't list them (docs/milestones/M19-pre-beta-fixes.md, 19c). entries: at least one,
// ranked.
export function summary(label: string, entries: { name: string; you: boolean; points: number }[]): string {
  const [leader] = entries;
  const you = entries.find((e) => e.you);
  const lead = leader.you ? `you lead with ${leader.points}` : `${leader.name} leads with ${leader.points}`;
  return `${label}, day by day: ${lead}${you && !leader.you ? `; you have ${you.points}` : ""}.`;
}

// The sizes below not named above are the approved mockup's (answer 27; https://claude.ai/artifact/X2izfDnUBedKQQz2GHgheX,
// project/Card.dc.html, checked 2026-11-17): text 4 below the point it marks, ticks 4 from the dot and 2 short of the
// label, day names 6 above the bottom, axis numbers at weight 400; the badge's radius 8 and the labels' weights 700 and
// 800 are the ticket's Numbers; 7 days and 6 gaps between them make the week.
export function layout({ players, days, hidden, picked, width, height, long, text, measure }: RaceInput) {
  // The room kept for text, and the labels' spacing, grow with it (14b-17, answer 6); the mockup's values are at 12px.
  const k = text / 12;
  const cum = new Map(players.map((p) => [p.key, running(p.daily)]));
  const total = (p: RacePlayer) => cum.get(p.key)![days - 1];
  const max = Math.max(1, ...players.map(total));
  const step = gridStep(max);
  const steps = Math.ceil(max / step);
  const values = Array.from({ length: steps + 1 }, (_, i) => i * step);
  const left = Math.max(LEFT, Math.max(...values.map((v) => measure(String(v), 400))) + AXIS_GAP);

  // You, the leader and the one found are named; players on the same total share a label.
  const you = players.find((p) => p.you);
  const leader = players[0];
  const found = players.find((p) => p.key === picked && !p.you);
  const named = [you, leader, found].filter((p, i, all): p is RacePlayer => p !== undefined && all.indexOf(p) === i);
  const byTotal = new Map<number, RacePlayer[]>();
  for (const p of named) byTotal.set(total(p), [...(byTotal.get(total(p)) ?? []), p]);
  const labels = [...byTotal].map(([points, who]) => {
    const role: Role = who.some((p) => p.you) ? "you" : who.includes(found!) ? "found" : "other";
    const weight = role === "other" ? 700 : 800;
    const said = (names: string) => `${names} ${points}`;
    const names = who.map((p) => (p.you ? p.name : shortName(p.name)));
    // A tie whose names would take half the drawing names one, the player picked before any other, and counts the rest, so the
    // lines keep the other half (Claude's choice; docs/milestones/M48-visual-audit.md, Numbers).
    const whole = said(names.join(" & "));
    const text = names.length > 1 && measure(whole, weight) > width / 2 ? said(`${names[Math.max(0, who.indexOf(found!))]} +${names.length - 1}`) : whole;
    return { points, role, text, width: measure(text, weight) };
  });

  // The last day's line ends where the widest label still fits after it: room is that x. A week not yet over keeps
  // no margin past Sunday for them unless the labels need it (answers 25 and 30).
  const room = width - LABEL_GAP - Math.max(...labels.map((l) => l.width));
  const right = days === 7 ? Math.min(width - RIGHT, room) : days > 1 ? Math.min(width - RIGHT, left + (6 * (room - left)) / (days - 1)) : width - RIGHT;
  const bottom = height - BOTTOM * k;
  const col = (right - left) / 6;
  const x = (i: number) => left + i * col;
  const y = (v: number) => bottom - (v / (steps * step)) * (bottom - TOP * k);
  const last = x(days - 1);

  const placed = labels.map((l) => ({ ...l, dot: y(l.points), x: last + LABEL_GAP, y: y(l.points) + 4 * k })).sort((a, b) => a.y - b.y);
  placed.forEach((l, i) => {
    if (i > 0 && l.y - placed[i - 1].y < LABEL_STEP * k) l.y = placed[i - 1].y + LABEL_STEP * k;
  });
  let limit = bottom + 4 * k;
  for (let i = placed.length - 1; i >= 0; i--) {
    placed[i].y = Math.min(placed[i].y, limit);
    limit = placed[i].y - LABEL_STEP * k;
  }

  const role = (p: RacePlayer): Role => (p.you ? "you" : p === found ? "found" : "other");
  const order: Record<Role, number> = { other: 0, found: 1, you: 2 };
  const lines = [...players]
    .sort((a, b) => order[role(a)] - order[role(b)])
    .map((p) => ({ key: p.key, role: role(p), points: cum.get(p.key)!.map((v, i): Point => ({ x: x(i), y: y(v) })) }));

  return {
    grid: values.map((v) => ({ y: y(v), ty: y(v) + 4 * k, text: String(v), x: left - AXIS_GAP, from: left, to: right })),
    names: (long ? LONG_DAYS : SHORT_DAYS).map((text, i) => ({
      x: x(i),
      y: height - 6 * k,
      text: i === days ? "Today" : text,
      today: i === days,
      hidden: hidden.includes(i),
    })),
    today: days < 7 ? { x: x(days), from: TOP * k, to: bottom } : null,
    lines,
    badge: { x: last, y: y(total(leader)), r: 8 * k, ty: y(total(leader)) + 4 * k },
    labels: placed,
    ticks: placed.filter((l) => Math.abs(l.y - 4 * k - l.dot) > TICK_FROM * k).map((l) => ({ x1: last + 4, y1: l.dot, x2: l.x - 2, y2: l.y - 4 * k })),
    // The player, never the viewer, whose line passes nearest a point on that point's day (answer 24).
    nearest(px: number, py: number): string | null {
      const day = Math.max(0, Math.min(days - 1, Math.round((px - left) / col)));
      let best: { key: string; d: number } | null = null;
      for (const p of players) {
        if (p.you) continue;
        const d = Math.abs(y(cum.get(p.key)![day]) - py);
        if (!best || d < best.d) best = { key: p.key, d };
      }
      return best?.key ?? null;
    },
  };
}
