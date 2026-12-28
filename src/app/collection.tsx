"use client";

// The player's collection, on Me (docs/milestones/M34-dabloons.md, 34e; human, 2026-12-25: "a way to equip the frames needs
// to be built on the site. Should be in the profile area, or like, yeah, where you have like a collection."): every frame
// they've bought round their own row, dearest tier first, each worn or taken off with one button, and tried on with a press
// on its picture as in the shop (34l; the human, 2026-12-26: "collection u should also be able to click frames and see the
// same visual display as the shop visual").
import { useEffect, useState } from "react";
import { FRAME_PRICES } from "@/config/tunables";
import { FRAMES, SPECIAL_FRAMES, type FrameId } from "@/dabloons/frames";
import type { Shop } from "@/dabloons/shop";
import { api, lastRead } from "@/lib/api-client";
import { Cover, OpensArrow } from "./cover";
import kit from "./kit.module.css";
import { errorText } from "./messages";
import { FrameChip, FrameLook } from "./frame-chips";
import { FramePreview } from "./frame-preview";
import styles from "./shop.module.css";
import { Line, Skeleton } from "./skeleton";

// What the player owns, asked for by Me beside its stats rather than after them, so the collection doesn't wait for both in turn.
export function useCollection() {
  const [shop, setShop] = useState<Shop | null>(() => lastRead<{ shop: Shop }>("/api/shop")?.shop ?? null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api<{ shop: Shop }>("/api/shop", { method: "GET" }).then((r) => (setShop(r.shop), setError(null)), (err) => setError(errorText(err)));
  }, []);
  return { shop, setShop, error, setError };
}

// onWorn: Me's header takes the frame on or off at once.
export function Collection({ name, onWorn, shop, setShop, error, setError }: { name: string; onWorn: (frame: FrameId | null) => void } & ReturnType<typeof useCollection>) {
  const [busy, setBusy] = useState(false);
  // The frame being tried on in the preview, if any (frame-preview.tsx).
  const [look, setLook] = useState<FrameId | null>(null);

  async function wear(frame: FrameId | null) {
    setBusy(true);
    try {
      setShop((await api<{ shop: Shop }>("/api/shop/wear", { method: "POST", body: { frame } })).shop);
      setError(null);
      onWorn(frame);
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  // A special frame comes first for its owner, the founder's before the rest, and counts as a frame like any other (34h; the human, 2026-12-25:
  // "Technically, it still counts as a frame, so it should be 126. And I own one of them.").
  const place = (id: FrameId) => (SPECIAL_FRAMES.indexOf(id) + 1 || SPECIAL_FRAMES.length + 1);
  const owned = shop
    ? FRAMES.filter((f) => shop.owned.includes(f.id)).toSorted((a, b) => place(a.id) - place(b.id) || FRAME_PRICES[b.tier] - FRAME_PRICES[a.tier])
    : [];
  // With no frame yet the card is the way to a first one; after it, the dabloons at the top of every page lead to the shop.
  const toShop = shop !== null && owned.length === 0;
  return (
    <section id="collection" aria-label="Collection" className={toShop ? `${kit.card} ${kit.opens}` : kit.card}>
      <div className={kit.head}>
        <h2>Collection</h2>
        {toShop && <OpensArrow />}
      </div>
      {toShop && <Cover href="/shop">Collection: open the shop</Cover>}
      {error && <p role="alert">{error}</p>}
      {!shop && !error && (
        <Skeleton label="Loading your collection">
          <Line />
        </Skeleton>
      )}
      {shop && (
        <p className={styles.note}>
          {owned.length === 0 ? "No frames yet. A frame from the shop goes round your row on every leaderboard." : `${owned.length} of ${FRAMES.length} frames`}
        </p>
      )}
      {owned.length > 0 && (
        <ul className={styles.goods}>
          {owned.map((f) => (
            <li key={f.id}>
              <div className={styles.head}>
                <b>{f.name}</b>
                <FrameChip frame={f.id} tier={f.tier} />
              </div>
              <FrameLook frame={f.id} title={f.name} name={name} onLook={setLook} />
              <div className={styles.act}>
                {/* The words a button shows come first in its name, so a voice command finds it (WCAG 2.2 2.5.3). */}
                {shop!.worn === f.id ? (
                  <button type="button" disabled={busy} onClick={() => void wear(null)}>
                    Wearing<span className="sr-only"> {f.name}, take it off</span>
                  </button>
                ) : (
                  <button type="button" disabled={busy} onClick={() => void wear(f.id)}>
                    Wear<span className="sr-only"> {f.name}</span>
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <FramePreview frame={look} name={name} onClose={() => setLook(null)} />
    </section>
  );
}
