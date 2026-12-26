// The shop of frames (docs/milestones/M34-dabloons.md, 34d and 34e): a frame is bought once, on a day it is offered, for its
// tier's price, with dabloons the player has; it is worn only when the player says so (34l; the human, 2026-12-26: "u should
// not auto wear frames u buy"), one at a time. The browser sends only a frame's name.
import type { Pool } from "pg";
import { FRAME_PRICES } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { log } from "@/lib/log";
import { STATUS } from "@/lib/status";
import { FRAMES, type FrameId } from "./frames";
import { todaysFrames } from "./rotation";

// A player's dabloons, as SQL: every payment less every purchase. player is a SQL expression, never player input.
export const balanceSql = (player: string) =>
  `((select coalesce(sum(l.amount), 0) from private.dabloon_ledger l where l.user_id = ${player})
    - (select coalesce(sum(b.price), 0) from private.dabloon_purchase b where b.user_id = ${player}))::int`;

// owned: the frames bought, first bought first; worn: the one shown round the player's rows, or none; today: the frames
// the player may buy today (src/dabloons/rotation.ts), those bought today still among them.
export type Shop = { balance: number; owned: FrameId[]; worn: FrameId | null; today: FrameId[] };

export async function getShop(db: Db, userId: string): Promise<Shop> {
  const { rows } = await db.query<Omit<Shop, "today"> & { day: string; before: FrameId[] }>(
    `select ${balanceSql("p.user_id")} as balance, p.frame as worn, private.today()::text as day,
            array(select b.frame from private.dabloon_purchase b where b.user_id = p.user_id order by b.created_at, b.frame) as owned,
            array(select b.frame from private.dabloon_purchase b where b.user_id = p.user_id and private.day_of(b.created_at) < private.today()) as before
     from private.profile p where p.user_id = $1`,
    [userId],
  );
  if (!rows[0]) throw new AppError("no_profile", STATUS.conflict);
  const { day, before, ...shop } = rows[0];
  return { ...shop, today: todaysFrames(userId, day, before) };
}

function readFrame(input: unknown) {
  const frame = FRAMES.find((f) => f.id === input);
  if (!frame) throw new AppError("unknown_frame", STATUS.badRequest);
  return frame;
}

// One transaction that first locks the player's profile, so two purchases at once take turns and the second sees what the
// first left (PostgreSQL 17, 13.3.2 Row-Level Locks).
export async function buyFrame(pool: Pool, userId: string, input: unknown): Promise<Shop> {
  const frame = readFrame(input);
  const client = await pool.connect();
  let broken = false;
  try {
    await client.query("begin");
    await client.query("select from private.profile where user_id = $1 for no key update", [userId]);
    const { balance, owned, today } = await getShop(client, userId);
    if (!today.includes(frame.id)) throw new AppError("frame_not_offered", STATUS.conflict);
    if (owned.includes(frame.id)) throw new AppError("frame_owned", STATUS.conflict);
    const price = FRAME_PRICES[frame.tier];
    if (balance < price) throw new AppError("not_enough_dabloons", STATUS.conflict);
    await client.query("insert into private.dabloon_purchase (user_id, frame, price) values ($1, $2, $3)", [userId, frame.id, price]);
    const shop = await getShop(client, userId);
    await client.query("commit");
    return shop;
  } catch (err) {
    // As in withPair (src/friends/requests.ts): a rollback that fails too leaves the connection in an unknown state, so it's
    // logged and the client destroyed, and the original error is the one thrown.
    try {
      await client.query("rollback");
    } catch (rollbackErr) {
      broken = true;
      log.error("rollback failed", { error: String(rollbackErr) });
    }
    throw err;
  } finally {
    client.release(broken);
  }
}

// null takes the frame off.
export async function wearFrame(db: Db, userId: string, input: unknown): Promise<Shop> {
  const frame = input === null ? null : readFrame(input).id;
  const { rowCount } = await db.query(
    `update private.profile p set frame = $2
     where p.user_id = $1 and ($2::text is null or exists (select from private.dabloon_purchase b where b.user_id = p.user_id and b.frame = $2))`,
    [userId, frame],
  );
  if (rowCount === 0) throw new AppError("frame_not_owned", STATUS.conflict);
  return getShop(db, userId);
}
