import { Suspense } from "react";
import { connection } from "next/server";
import { readServerEnv } from "@/config/env";
import { PlantedLanding } from "./landing";

// The bot check's site key reaches the browser at request time, as on Biggest Fan's page (src/app/live/biggest-fan/page.tsx).
async function WithKey() {
  await connection();
  return <PlantedLanding siteKey={readServerEnv().turnstile.siteKey} />;
}

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WithKey />
    </Suspense>
  );
}
