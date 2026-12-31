'use client';

import { useEffect } from 'react';
import type { RefObject } from 'react';

/** A field that can no longer be changed closes the panel it had open, as the browser does with its own. */
export function useCloseWhen(
  blocked: boolean | undefined,
  panelRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    // Without `popover`, there is nothing to close: jsdom.
    if (blocked && panelRef.current?.popover) panelRef.current.hidePopover();
  }, [blocked, panelRef]);
}
