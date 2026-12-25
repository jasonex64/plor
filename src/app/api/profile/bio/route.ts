import { createAuthClient, requireUserId } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { checkProtocol, handle, readJsonObject } from "@/lib/http";
import { readBio, setBio } from "@/lib/profile";

// Sets or clears the signed-in player's bio (docs/milestones/M38-bios.md). The user comes from the verified session,
// never from the body; the database checks the length.
export const POST = handle(async (request) => {
  checkProtocol(request);
  const userId = await requireUserId(await createAuthClient());
  const bio = readBio((await readJsonObject(request)).bio);
  await setBio(getPool(), userId, bio);
  return Response.json({ ok: true, bio });
});
