"use client";

// /shop, opened from the coin (docs/milestones/M34-dabloons.md, 34d and 34e): today's few frames round the player's own row,
// each under its name, rarity and price (34l), the price gone and Owned beside its button once it is bought, a press on one tries it on (frame-preview.tsx), under them every frame there
// is by rarity (34g), and one button each: buy it, in two presses as nothing can be given back, or wear it, or take it off.
// A frame bought is not worn until its Wear is pressed (34l), here or in the collection on Me (collection.tsx).
import { useEffect, useRef, useState } from "react";
import { FRAME_PRICES, SHOP } from "@/config/tunables";
import { FRAMES, SPECIAL_FRAMES, type FrameId, type Tier } from "@/dabloons/frames";
import { ButtonLink } from "./button-link";
import type { Shop } from "@/dabloons/shop";
import { api, lastRead } from "@/lib/api-client";
import { Coin } from "./dabloons";
import { Folded } from "./fold";
import { FrameLook, HowToGet, OwnedChip, SpecialChip, TIER_NAMES, TierChip } from "./frame-chips";
import { FramePreview } from "./frame-preview";
import kit from "./kit.module.css";
import { errorText } from "./messages";
import { CoinTabs } from "./missions";
import { useOpen } from "./open";
import styles from "./shop.module.css";
import { Line, Skeleton } from "./skeleton";

// The catalog's order, the dearest first, as the day's roll goes (rotation.ts).
const TIERS: Tier[] = ["legendary", "epic", "rare", "uncommon"];

// The chance a place in today's shop holds each rarity, as the roll goes from the dearest down (rotation.ts): 4%, then
// 12% of the rest, then 30% of what is left, the rest uncommon.
function chances(): [Tier, number][] {
  const { legendary, epic, rare } = SHOP.odds;
  const [afterLegendary, afterEpic] = [1 - legendary, (1 - legendary) * (1 - epic)];
  return [
    ["legendary", legendary],
    ["epic", afterLegendary * epic],
    ["rare", afterEpic * rare],
    ["uncommon", afterEpic * (1 - rare)],
  ];
}

// A double tap, or a key held down, is one press, not the two that buy (docs/milestones/M34-dabloons.md, Numbers).
const ONE_PRESS_MS = 500;

// onBought: the counter in the frame reads the total again.
export function ShopScreen({ name, onBought }: { name: string; onBought: () => void }) {
  const [shop, setShop] = useState<Shop | null>(() => lastRead<{ shop: Shop }>("/api/shop")?.shop ?? null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // The frame pressed once, its button now asking; no longer once the page is left.
  const [asked, setAsked] = useState<FrameId | null>(null);
  const [asking, setAsking] = useOpen();
  const lastPress = useRef(0);
  // The frame bought last on this visit, whose Owned pops in.
  const [bought, setBought] = useState<FrameId | null>(null);
  // The frame being tried on in the preview, if any (frame-preview.tsx).
  const [look, setLook] = useState<FrameId | null>(null);
  useEffect(() => {
    api<{ shop: Shop }>("/api/shop", { method: "GET" }).then((r) => (setShop(r.shop), setError(null)), (err) => setError(errorText(err)));
  }, []);

  async function change(path: "/api/shop/buy" | "/api/shop/wear", frame: FrameId | null) {
    setBusy(true);
    setAsking(false);
    try {
      setShop((await api<{ shop: Shop }>(path, { method: "POST", body: { frame } })).shop);
      setError(null);
      if (path === "/api/shop/buy") {
        setBought(frame);
        onBought();
      }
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
          {ask ? `Buy for ${cost}?` : "Buy"}
          <span className="sr-only"> {title}</span>
        </button>
      </>
    );
  }

  const sample = (id: FrameId, title: string) => <FrameLook frame={id} title={title} name={name} onLook={setLook} />;

  return (
    <section aria-label="Shop" className={styles.shop}>
      <CoinTabs here="/shop" />
      {error && <p role="alert">{error}</p>}
      {!shop && !error && (
        <Skeleton label="Loading the shop">
          <section className={kit.card}>
            <Line />
          </section>
        </Skeleton>
      )}
      {shop && (
        <section aria-label="Today's frames" className={`${kit.card} ${styles.today}`}>
          <h2>Today&apos;s frames</h2>
          <p className={styles.note}>
            {shop.today.length > 0 ? "New frames every day." : "You have every frame."}
          </p>
          <ul className={`${styles.goods} ${styles.offers}`}>
            {FRAMES.filter((f) => shop.today.includes(f.id)).map((f) => (
              <li key={f.id}>
                {/* Its name, rarity and price over its picture (34l; the human, 2026-12-26: "title of the frame and rarity
                    and cost should go above the image"). */}
                <div className={styles.head}>
                  <b>{f.name}</b>
                  <TierChip tier={f.tier} />
                  {!shop.owned.includes(f.id) && (
                    <span className={styles.price}>
                      <Coin size={20 /* docs/research/mocks/34d/index.html */} />
                      {FRAME_PRICES[f.tier].toLocaleString("en-US")}
                      <span className="sr-only"> dabloons</span>
                    </span>
                  )}
                </div>
                {sample(f.id, f.name)}
                <div className={styles.act}>
                  {shop.owned.includes(f.id) && <OwnedChip fresh={bought === f.id} />}
                  {action(f.id, f.name, FRAME_PRICES[f.tier], shop)}
                </div>
              </li>
            ))}
          </ul>
          <h3 className={styles.oddsTitle}>Odds for each of the {SHOP.slots} frames</h3>
          <ul className={styles.odds} aria-label="Odds">
            {chances().map(([tier, chance]) => (
              <li key={tier}>
                <TierChip tier={tier}>
                  {/* One decimal place at most: 4%, 11.5%, 25.3%, 59.1%. */}
                  <b>{(chance * 100).toLocaleString("en-US", { maximumFractionDigits: 1 })}%</b>
                </TierChip>
              </li>
            ))}
          </ul>
          <ButtonLink href="/me#collection">Your collection</ButtonLink>
        </section>
      )}
      {shop && (
        // Every frame there is, so a player can save up for one (the human, 2026-12-25: "a catelog list of all the possible
        // frames out there grouped by rarity in case someone wants to save up for one specifc one"). Each rarity is shut
        // until it is pressed, so the page draws only the frames looked at.
        <section aria-label="All frames" className={kit.card}>
          <h2>All frames</h2>
          <p className={styles.note}>Special frames are never sold. Any other can turn up in your daily {SHOP.slots}.</p>
          <Folded title="Special" inCard chip={<SpecialChip named={false}>Not for sale</SpecialChip>}>
            <ul className={styles.goods} aria-label="Special frames">
              {FRAMES.filter((f) => SPECIAL_FRAMES.includes(f.id)).map((f) => (
                <li key={f.id}>
                  <div className={styles.head}>
                    <b>{f.name}</b>
                    {shop.owned.includes(f.id) ? <OwnedChip /> : <SpecialChip named={false}>Not for sale</SpecialChip>}
                  </div>
                  {sample(f.id, f.name)}
                  <HowToGet frame={f.id} />
                </li>
              ))}
            </ul>
          </Folded>
          {TIERS.map((tier) => {
            const all = FRAMES.filter((f) => f.tier === tier && !SPECIAL_FRAMES.includes(f.id));
            return (
              <Folded
                key={tier}
                title={TIER_NAMES[tier]}
                inCard
                chip={
                  <TierChip tier={tier} named={false}>
                    {all.length}
                    <span className={styles.wide}> frames</span>
                    <Coin size={16 /* the rarity's symbol beside it (TierChip) */} />
                    {FRAME_PRICES[tier].toLocaleString("en-US")}
                    <span className="sr-only"> dabloons each</span>
                  </TierChip>
                }
              >
                <ul className={styles.goods} aria-label={`${TIER_NAMES[tier]} frames`}>
                  {all.map((f) => (
                    <li key={f.id}>
                      <div className={styles.head}>
                        <b>{f.name}</b>
                        {shop.owned.includes(f.id) && <OwnedChip />}
                      </div>
                      {sample(f.id, f.name)}
                    </li>
                  ))}
                </ul>
              </Folded>
            );
          })}
        </section>
      )}
      <FramePreview frame={look} name={name} onClose={() => setLook(null)} />
    </section>
  );
}
