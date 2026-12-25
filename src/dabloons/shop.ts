// The shop of frames (docs/milestones/M34-dabloons.md, 34d): a frame is bought once, for its tier's price, with dabloons the
// player has, and worn at once; one is worn at a time. The browser sends only a frame's name.
import type { Pool } from "pg";
import { FRAME_PRICES } from "@/config/tunables";
import type { Db } from "@/lib/db";
import { AppError } from "@/lib/http";
import { log } from "@/lib/log";
import { STATUS } from "@/lib/status";
import { FRAMES, type FrameId } from "./frames";

// A player's dabloons, as SQL: every payment less every purchase. player is a SQL expression, never player input.
export const balanceSql = (player: string) =>
  `((select coalesce(sum(l.amount), 0) from private.dabloon_ledger l where l.user_id = ${player})
    - (select coalesce(sum(b.price), 0) from private.dabloon_purchase b where b.user_id = ${player}))::int`;

// owned: the frames bought, first bought first; worn: the one shown round the player's rows, or none.
export type Shop = { balance: number; owned: FrameId[]; worn: FrameId | null };

export async function getShop(db: Db, userId: string): Promise<Shop> {
  const { rows } = await db.query<Shop>(
    `select ${balanceSql("p.user_id")} as balance, p.frame as worn,
            array(select b.frame from private.dabloon_purchase b where b.user_id = p.user_id order by b.created_at, b.frame) as owned
     from private.profile p where p.user_id = $1`,
    [userId],
  );
  if (!rows[0]) throw new AppError("no_profile", STATUS.conflict);
  return rows[0];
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
    const { balance, owned } = await getShop(client, userId);
    if (owned.includes(frame.id)) throw new AppError("frame_owned", STATUS.conflict);
    const price = FRAME_PRICES[frame.tier];
    if (balance < price) throw new AppError("not_enough_dabloons", STATUS.conflict);
    await client.query("insert into private.dabloon_purchase (user_id, frame, price) values ($1, $2, $3)", [userId, frame.id, price]);
    const shop = await wearFrame(client, userId, frame.id);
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
