// A board's order (M09 D4), shared by the server's boards and the screen, which ranks the overall board's Average itself
// (M16 16e-3b, answer 29): highest first, ties alphabetically by name, then by username so the order is stable.
export function ranked<T extends { name: string; username: string }>(entries: T[], score: (e: T) => number): T[] {
  return entries.sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name) || a.username.localeCompare(b.username));
}

// A player's place on a board: one more than the players with more points, so players level on points share it and the
// next place is skipped, 1, 1, 3 (human, 2026-12-25: "make sure ties are accounted for as just the same number"), as the
// weekly dabloons are paid (src/dabloons/dabloons.ts).
export function placeOf(entries: { points: number }[], entry: { points: number }): number {
  return entries.filter((e) => e.points > entry.points).length + 1;
}
