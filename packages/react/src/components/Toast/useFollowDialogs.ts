'use client';

import { useLayoutEffect, useState, useSyncExternalStore } from 'react';
import type { RefObject } from 'react';

const subscribeToNothing = () => () => {};

/**
 * With a modal dialog open, the browser blocks everything outside it: clicks, focus and the screen
 * reader. This keeps the Toasts inside the dialog in front and, with none open, in `placeRef`.
 *
 * Returns the container for them, which moves in one piece: nothing mounts again, and the countdowns go
 * on. It only exists in the browser.
 */
export function useFollowDialogs(placeRef: RefObject<HTMLElement | null>) {
  const inBrowser = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
  const [container] = useState(() => {
    if (typeof document === 'undefined') return null;
    const element = document.createElement('div');
    element.className = 'azio-toaster__place';
    return element;
  });

  useLayoutEffect(() => {
    if (!inBrowser || !container) return;
    const place = placeRef.current!;
    const region = container.querySelector<HTMLElement>('[popover]')!;
    // jsdom has neither `popover` nor modal dialogs.
    if (!region.showPopover) {
      place.append(container);
      return () => container.remove();
    }

    /** In the order they opened, which is not always the one they have in the page. */
    let dialogs: Element[] = [];

    const follow = () => {
      const open = Array.from(document.querySelectorAll('dialog:modal'));
      dialogs = [
        ...dialogs.filter((dialog) => open.includes(dialog)),
        ...open.filter((dialog) => !dialogs.includes(dialog)),
      ];
      const target = dialogs.at(-1) ?? place;
      // A dialog removed from the page without closing takes the Toasts with it.
      observer.observe(document, {
        subtree: true,
        attributeFilter: ['open'],
        childList: target !== place,
      });
      if (container.parentNode === target) return;

      target.append(container);
      // Top layer: in front of the dialog, without `z-index`. Leaving the page closed it.
      region.showPopover();
    };

    const observer = new MutationObserver((records) => {
      if (!container.isConnected || records.some(({ type }) => type === 'attributes')) follow();
    });
    follow();
    return () => {
      observer.disconnect();
      container.remove();
    };
  }, [inBrowser, container, placeRef]);

  return inBrowser ? container : null;
}
