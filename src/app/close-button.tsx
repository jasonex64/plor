import type { Ref } from "react";
import kit from "./kit.module.css";

// The one × that closes a box, a sheet or a game (kit.module.css, .close), drawn as the app's icons are, so it is the same size in
// every one of them.
export function CloseButton({ label = "Close", onClick, ref }: { label?: string; onClick: () => void; ref?: Ref<HTMLButtonElement> }) {
  return (
    <button ref={ref} type="button" className={kit.close} aria-label={label} onClick={onClick}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );
}
