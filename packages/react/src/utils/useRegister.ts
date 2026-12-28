'use client';

import { useLayoutEffect } from 'react';

/**
 * Tells the parent component that this element is mounted. It lets the parent reference in
 * `aria-describedby`/`aria-labelledby` only ids that exist.
 */
export function useRegister(register: ((present: boolean) => void) | undefined) {
  useLayoutEffect(() => {
    if (!register) return;
    register(true);
    return () => register(false);
  }, [register]);
}
