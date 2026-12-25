import { Suspense } from "react";
import { connection } from "next/server";
import { readServerEnv } from "@/config/env";
import { RoomScreen } from "../../room";
import { cleanCode } from "../../rooms";

// A Planted room by its code, /live/planted/<code>: the link a Planted room gives to copy
// (docs/milestones/M36-36b-match.md, "One room, one game"). It is the room's page (src/app/live/[code]/page.tsx) with the
// join form in Planted's look: a room's game isn't told to a browser with no seat in it, so the address says it.
export default function Page({ params }: PageProps<"/live/planted/[code]">) {
  return (
    <Suspense fallback={null}>
      <WithCode params={params} />
    </Suspense>
  );
}

async function WithCode({ params }: { params: PageProps<"/live/planted/[code]">["params"] }) {
  const { code } = await params;
  await connection();
  return <RoomScreen code={cleanCode(code)} siteKey={readServerEnv().turnstile.siteKey} planted />;
}
