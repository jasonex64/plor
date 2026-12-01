import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { AppError, checkProtocol, handle } from "@/lib/http";
import { getProfile } from "@/lib/profile";
import { STATUS } from "@/lib/status";
import { getTodayBoard, readBoardGame } from "@/friends/leaderboard";
import { readGroupId } from "@/groups/groups";

// Today's standings (docs/milestones/M22-todays-board.md): the signed-in player and their friends by default, or a
// group's members with `?group=<id>`, for its members only, once the player has finished the game it names (Overall:
// each of today's games). It reads today's runs and writes no ledger row. It names its game, or Overall, as yesterday's does.
// A signed-in person with no profile (no username picked yet, or the profile gone) is refused as on the app's other
// routes: the board ranks the viewer among the players' profiles (src/friends/leaderboard.ts, getTodayBoard).
export const GET = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const params = new URL(request.url).searchParams;
  const game = readBoardGame(params.get("game"));
  const group = params.get("group");
  const db = getPool();
  if ((await getProfile(db, userId)) === null) throw new AppError("no_profile", STATUS.conflict);
  return Response.json({ ok: true, board: await getTodayBoard(db, userId, group === null ? null : readGroupId(group), game) });
});
