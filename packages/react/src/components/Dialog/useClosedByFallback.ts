'use client';

import { useEffect } from 'react';
import type { ComponentPropsWithRef, RefObject } from 'react';

type ClosedBy = ComponentPropsWithRef<'dialog'>['closedby'];

/**
 * Reproduces `closedby` in browsers that do not implement it yet. Where it is supported, it does
 * nothing. It can be removed once the attribute is in every supported browser.
 */
export function useClosedByFallback(ref: RefObject<HTMLDialogElement | null>, closedBy: ClosedBy) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    if (closedBy === 'none') {
      const preventCancel = (event: Event) => {
        if (event.target === dialog) event.preventDefault();
      };
      // Chrome ignores the cancellation of `cancel` on the second Esc in a row; blocking the key
      // covers that case.
      const preventEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') event.preventDefault();
      };
      dialog.addEventListener('cancel', preventCancel);
      dialog.addEventListener('keydown', preventEscape);
      return () => {
        dialog.removeEventListener('cancel', preventCancel);
        dialog.removeEventListener('keydown', preventEscape);
      };
    }

    if (closedBy === 'any') {
      // A click on the backdrop has the dialog itself as its target; the coordinates tell it apart
      // from a click on the padding.
      const isBackdrop = (event: MouseEvent) => {
        const box = dialog.getBoundingClientRect();
        const inside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        return event.target === dialog && !inside;
      };
      // The gesture has to start and end on the backdrop: selecting text and releasing outside does
      // not close it.
      let startedOnBackdrop = false;
      const onPointerDown = (event: PointerEvent) => {
        startedOnBackdrop = isBackdrop(event);
      };
      const onClick = (event: MouseEvent) => {
        // Like the browser, lets the page cancel before closing.
        if (startedOnBackdrop && isBackdrop(event)) {
          const cancel = new Event('cancel', { cancelable: true });
          if (dialog.dispatchEvent(cancel)) dialog.close();
        }
        startedOnBackdrop = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('click', onClick);
      return () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('click', onClick);
      };
    }

    return undefined;
  }, [ref, closedBy]);
}
