import { Suspense } from "react";
import { connection } from "next/server";
import { readServerEnv } from "@/config/env";
import { Landing } from "../landing";

// The bot check's site key reaches the browser at request time, as guest play's does (src/app/guest-play.tsx;
// node_modules/next/dist/docs/01-app/03-api-reference/04-functions/connection.md).
async function WithKey() {
  await connection();
  return <Landing siteKey={readServerEnv().turnstile.siteKey} />;
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WithKey />
    </Suspense>
  );
}
