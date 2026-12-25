import { Suspense } from "react";
import { connection } from "next/server";
import { readServerEnv } from "@/config/env";
import { RoomScreen } from "../room";
import { cleanCode } from "../rooms";

// A room by its code, /live/<code> (docs/milestones/M33-33b-rooms.md). params is runtime data under Cache Components, so it
// is read inside the page's own Suspense boundary, as on a group's page (src/app/(shell)/g/[code]/page.tsx); the bot check's
// site key comes at request time, as guest play's does (src/app/guest-play.tsx). The code is cleaned as the join field
// cleans it, so a link typed in lower case opens the same room.
export default function Page({ params }: PageProps<"/live/[code]">) {
  return (
    <Suspense fallback={null}>
      <WithCode params={params} />
    </Suspense>
  );
}

async function WithCode({ params }: { params: PageProps<"/live/[code]">["params"] }) {
  const { code } = await params;
  await connection();
  return <RoomScreen code={cleanCode(code)} siteKey={readServerEnv().turnstile.siteKey} />;
}
