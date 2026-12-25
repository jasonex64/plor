// Planted's clippings, in the database so that an admin can change them (docs/milestones/M33-33d-live-games-admin.md):
// short news stories with a gap for each player of a group. {A} and {B} are always filled; {C} only by a group of three,
// and the story reads whole without it. Server only: a page is sent the clippings in play.
import type { Db } from "@/lib/db";

export type Passage = { head: string; body: string };
export type Clippings = ReadonlyMap<number, Passage>;

// Those this server has read. A row's words never change (an edit is a new row), so none is ever read twice.
const known = new Map<number, Passage>();

// The clippings with these IDs, removed ones too: a match keeps those it was dealt.
export async function clippingsOf(db: Db, ids: number[]): Promise<Clippings> {
  const missing = ids.filter((id) => !known.has(id));
  if (missing.length > 0) {
    const { rows } = await db.query<Passage & { id: number }>("select id, head, body from private.planted_clipping where id = any($1)", [missing]);
    for (const { id, head, body } of rows) known.set(id, { head, body });
  }
  return known;
}
