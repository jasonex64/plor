"use client";

// /shop, opened from the coin (docs/milestones/M34-dabloons.md, 34d and 34e): today's few frames round the player's own row,
// each under its name, rarity and price (34l), a press on one tries it on (frame-preview.tsx), under them every frame there
// is by rarity (34g), and one button each: buy it, in two presses as nothing can be given back, or wear it, or take it off.
// A frame bought is not worn until its Wear is pressed (34l), here or in the collection on Me (collection.tsx).
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FRAME_PRICES, SHOP } from "@/config/tunables";
import { FRAMES, SPECIAL_FRAMES, SPECIAL_HOW, type FrameId, type Tier } from "@/dabloons/frames";
import { ButtonLink } from "./button-link";
import type { Shop } from "@/dabloons/shop";
import { api } from "@/lib/api-client";
import { Avatar } from "./avatar";
import { Coin } from "./dabloons";
import { Folded } from "./fold";
import { FrameArt, framed } from "./frame";
import { FramePreview } from "./frame-preview";
import kit from "./kit.module.css";
import { Icon } from "./logo";
import { BOX, CORNER } from "./logo-shape";
import { errorText } from "./messages";
import { CoinTabs } from "./missions";
import { useOpen } from "./open";
import styles from "./shop.module.css";
import { Line, Skeleton } from "./skeleton";

const TIER_NAMES: Record<Tier, string> = { uncommon: "Uncommon", rare: "Rare", epic: "Epic", legendary: "Legendary" };

// Each rarity's own shape in its own colour, so they are told apart without reading (the human, 2026-12-25: "rarities
// should be displayed with different color symbols, not just text that's the same color"): a green dot, a blue diamond,
// a purple star, a gold crown. The colours are shop.module.css's; the rarity's name is always written beside its symbol.
const TIER_SHAPES: Record<Tier, string> = {
  uncommon: "M8 2.5a5.500 5.500 0 1 0 0 11a5.500 5.500 0 1 0 0-11z",
  rare: "M8 1.200 14.200 8 8 14.800 1.800 8z",
  epic: "M8 1l2.060 4.400 4.800.580-3.540 3.300.940 4.740L8 11.660 3.740 14.020l.940-4.740L1.140 5.980l4.800-.580z",
  legendary: "M1.500 4.500 5 8l3-5.500L11 8l3.500-3.500-1.300 8.500H2.800z",
};

// named: the rarity's name after its symbol, left out where a heading beside the chip already says it.
export function TierChip({ tier, named = true, children }: { tier: Tier; named?: boolean; children?: ReactNode }) {
  return (
    <span className={`${kit.chip} ${styles.tier}`} data-tier={tier}>
      <svg className={styles.mark} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={TIER_SHAPES[tier]} />
      </svg>
      {named && TIER_NAMES[tier]}
      {children}
    </span>
  );
}

// The special frames are a tier of their own, under Plor's logo in place of a rarity's symbol (the human, 2026-12-26:
// "rename \"founder\" tier to just \"special\" tier (special will just be like all the unusual frames) and it will have the
// plor logo as the symbol for rarity").
export function SpecialChip({ named = true, children }: { named?: boolean; children?: ReactNode }) {
  return (
    <span className={`${kit.chip} ${styles.tier}`} data-tier="special">
      <svg className={styles.seal} width="16" height="16" viewBox={`0 0 ${BOX} ${BOX}`} aria-hidden="true">
        <Icon corner={CORNER} />
      </svg>
      {named && "Special"}
      {children}
    </span>
  );
}

// A frame's tier wherever one is shown: a rarity's chip, or Special's (34k).
export function FrameChip({ frame, tier }: { frame: FrameId; tier: Tier }) {
  return SPECIAL_FRAMES.includes(frame) ? <SpecialChip /> : <TierChip tier={tier} />;
}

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

// A frame's picture; the whole of it is the button that tries the frame on (frame-preview.tsx).
export function FrameLook({ frame, title, name, onLook }: { frame: FrameId; title: string; name: string; onLook: (frame: FrameId) => void }) {
  return (
    <div className={styles.sample}>
      <FrameSample frame={frame} name={name} />
      <button type="button" className={styles.look} onClick={() => onLook(frame)}>
        <span className="sr-only">Preview {title}</span>
      </button>
    </div>
  );
}

// How a special frame is got, in a box under its picture (34l; the human, 2026-12-26: "there should be a little
// detail/description box for each of the special frames for how u cna get it").
export function HowToGet({ frame }: { frame: FrameId }) {
  const how = SPECIAL_HOW[frame];
  return how ? (
    <p className={styles.how}>
      <b>How to get it</b> {how}
    </p>
  ) : null;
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
        <section aria-label="Today's frames" className={kit.card}>
          <h2>Today&apos;s frames</h2>
          <p className={styles.note}>
            {shop.today.length > 0 ? "New frames every day." : "You have every frame."}
          </p>
          <ul className={styles.goods}>
            {FRAMES.filter((f) => shop.today.includes(f.id)).map((f) => (
              <li key={f.id}>
                {/* Its name, rarity and price over its picture (34l; the human, 2026-12-26: "title of the frame and rarity
                    and cost should go above the image"). */}
                <div className={styles.head}>
                  <b>{f.name}</b>
                  <TierChip tier={f.tier} />
                  <span className={styles.price}>
                    <Coin size={20 /* docs/research/mocks/34d/index.html */} />
                    {FRAME_PRICES[f.tier].toLocaleString("en-US")}
                    <span className="sr-only"> dabloons</span>
                  </span>
                </div>
                {sample(f.id, f.name)}
                <div className={styles.act}>{action(f.id, f.name, FRAME_PRICES[f.tier], shop)}</div>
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
                    <SpecialChip named={false}>{shop.owned.includes(f.id) ? "Owned" : "Not for sale"}</SpecialChip>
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
                    {all.length} frames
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
                        {shop.owned.includes(f.id) && <span className={kit.chip}>Owned</span>}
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
