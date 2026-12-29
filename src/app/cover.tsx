import Link from "next/link";
import type { ComponentProps } from "react";
import kit from "./kit.module.css";

// A box that only goes to one place is itself what is pressed, with no Open button in it (the human, 2026-12-27: "u should
// probably just go there by clicking anywhere on that entire row, so the button doesnt even need to exist"). The box takes
// the kit's .opens; its link lies over the whole of it, so nothing is nested in a link and a screen reader hears the words
// given here, not the whole box (https://inclusive-components.design/cards/). Any other control in the box lies above it.
export function Cover({ children, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link {...props} className={kit.cover}>
      <span className="sr-only">{children}</span>
    </Link>
  );
}

// The same for a box that shows its link already (Play, a player's name): for a pointer or a finger only, as the avatar
// beside a name is (player-link.tsx), so the keyboard and a screen reader meet the way once.
export function PointerCover(props: Omit<ComponentProps<typeof Link>, "children">) {
  return <Link {...props} className={kit.cover} aria-hidden="true" tabIndex={-1} />;
}

// The same as a button, for what opens in place.
export function CoverButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className={kit.cover} onClick={onClick}>
      <span className="sr-only">{children}</span>
    </button>
  );
}

// What says such a box opens, at its right edge: a phone has no pointer to light it.
export function OpensArrow() {
  return <span className={kit.arrow} aria-hidden="true" />;
}
