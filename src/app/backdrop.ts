// A tap on the dimmed page behind a modal <dialog> closes it (docs/milestones/M14-14b-2c-review-items.md, item 26;
// closedby="any" isn't in Safari: SOURCES.md, HTML <dialog>), when the press both starts and ends on the backdrop: a text
// selection dragged out of the box leaves it open. The handlers go on the <dialog> itself.
import { useRef, type MouseEvent, type PointerEvent } from "react";

// Whether a pointer is outside the dialog's own box, on the dimmed page.
function onBackdrop(dialog: HTMLDialogElement, event: { clientX: number; clientY: number }): boolean {
  const box = dialog.getBoundingClientRect();
  return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
}

export function useBackdropClose(close: () => void) {
  const pressedOutside = useRef(false);
  return {
    onPointerDown: (event: PointerEvent<HTMLDialogElement>) => {
      pressedOutside.current = onBackdrop(event.currentTarget, event);
    },
    // A press that became a scroll never ends in a click, so it's forgotten here
    // (docs/milestones/M14-14b-22-settings-and-invites.md).
    onPointerCancel: () => {
      pressedOutside.current = false;
    },
    onClick: (event: MouseEvent<HTMLDialogElement>) => {
      // A click from the keyboard has no press and no count (detail 0), so it never closes the dialog.
      if (event.detail > 0 && pressedOutside.current && onBackdrop(event.currentTarget, event)) close();
      pressedOutside.current = false;
    },
  };
}
