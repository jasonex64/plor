"use client";

// /shop, opened from the coin (docs/milestones/M34-dabloons.md, 34d and 34e): today's few frames round the player's own row,
// with one button each: buy it, in two presses as nothing can be given back, or wear it, or take it off. What the player
// has bought is worn from the collection on Me (collection.tsx).
import { useEffect, useRef, useState } from "react";
import { FRAME_PRICES } from "@/config/tunables";
import { FRAMES, type FrameId, type Tier } from "@/dabloons/frames";
import { ButtonLink } from "./button-link";
import type { Shop } from "@/dabloons/shop";
import { api } from "@/lib/api-client";
import { Avatar } from "./avatar";
import { Coin } from "./dabloons";
import { FrameArt, framed } from "./frame";
import kit from "./kit.module.css";
import { errorText } from "./messages";
import { useOpen } from "./open";
import styles from "./shop.module.css";
import { Line, Skeleton } from "./skeleton";

export const TIER_NAMES: Record<Tier, string> = { uncommon: "Uncommon", rare: "Rare", epic: "Epic", legendary: "Legendary" };

// A picture of the player's row on a board in a frame, its points made up (docs/research/mocks/34d/index.html).
export function FrameSample({ frame, name }: { frame: FrameId; name: string }) {
  return (
    <div aria-hidden="true" {...framed(`${kit.row} ${kit.board}`, frame)}>
      <Avatar name={name} />
      <span className={`${kit.grow} ${styles.name}`}>{name}</span>
      <b>150 points</b>
      <FrameArt frame={frame} />
    </div>
  );
}

// A double tap, or a key held down, is one press, not the two that buy (docs/milestones/M34-dabloons.md, Numbers).
const ONE_PRESS_MS = 500;

// onBought: the counter in the frame reads the total again.
export function ShopScreen({ name, onBought }: { name: string; onBought: () => void }) {
  const [shop, setShop] = useState<Shop | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The frame pressed once, its button now asking; no longer once the page is left.
  const [asked, setAsked] = useState<FrameId | null>(null);
  const [asking, setAsking] = useOpen();
  const lastPress = useRef(0);
  useEffect(() => {
    api<{ shop: Shop }>("/api/shop", { method: "GET" }).then((r) => (setShop(r.shop), setError(null)), (err) => setError(errorText(err)));
  }, []);

  async function change(path: "/api/shop/buy" | "/api/shop/wear", frame: FrameId | null) {
    setBusy(true);
    setAsking(false);
    try {
      setShop((await api<{ shop: Shop }>(path, { method: "POST", body: { frame } })).shop);
      setError(null);
      if (path === "/api/shop/buy") onBought();
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  // The words a button shows come first in its name, so a voice command finds it (WCAG 2.2 2.5.3).
  function action(id: FrameId, title: string, price: number, { balance, owned, worn }: Shop) {
    const cost = price.toLocaleString("en-US");
    if (worn === id)
      return (
        <button type="button" disabled={busy} onClick={() => void change("/api/shop/wear", null)}>
          Wearing<span className="sr-only"> {title}, take it off</span>
        </button>
      );
    if (owned.includes(id))
      return (
        <button type="button" disabled={busy} onClick={() => void change("/api/shop/wear", id)}>
          Wear<span className="sr-only"> {title}</span>
        </button>
      );
    const ask = asking && asked === id;
    return (
      <>
        {balance < price && <span className={kit.chip}>{(price - balance).toLocaleString("en-US")} to go</span>}
        <button
          type="button"
          className={ask ? kit.primary : undefined}
          disabled={busy || balance < price}
          onClick={(event) => {
            const since = event.timeStamp - lastPress.current;
            lastPress.current = event.timeStamp;
            if (ask) return void (since > ONE_PRESS_MS && change("/api/shop/buy", id));
            setAsked(id);
            setAsking(true);
          }}
        >
          {ask ? (
            `Buy for ${cost}?`
          ) : (
            <>
              <Coin size={20 /* docs/research/mocks/34d/index.html */} />
              {cost}
            </>
          )}
          <span className="sr-only"> dabloons, {title}</span>
        </button>
      </>
    );
  }

  return (
    <section aria-label="Shop" className={styles.shop}>
      <h2 className={styles.heading}>Shop</h2>
      {error && <p role="alert">{error}</p>}
      {!shop && !error && (
        <Skeleton label="Loading the shop">
          <section className={kit.card}>
            <Line />
          </section>
        </Skeleton>
      )}
      {shop && (
        <section aria-label="Today's frames" className={kit.card}>
          <h3>Today&apos;s frames</h3>
          <p className={styles.note}>
            {shop.today.length > 0 ? "Five frames you don't have yet, new every day." : "You have every frame."}
          </p>
          <ul className={styles.goods}>
            {FRAMES.filter((f) => shop.today.includes(f.id)).map((f) => (
              <li key={f.id}>
                <FrameSample frame={f.id} name={name} />
                <div className={styles.act}>
                  <b>{f.name}</b>
                  <span className={`${kit.chip} ${styles.tier}`}>{TIER_NAMES[f.tier]}</span>
                  {action(f.id, f.name, FRAME_PRICES[f.tier], shop)}
                </div>
              </li>
            ))}
          </ul>
          <ButtonLink href="/me#collection">Your collection</ButtonLink>
        </section>
      )}
    </section>
  );
}
