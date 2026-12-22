'use client';

import { useLayoutEffect } from 'react';

/**
 * Avisa o componente pai que este elemento está montado. Serve para o pai só referenciar em
 * `aria-describedby`/`aria-labelledby` ids que existem.
 */
export function useRegister(register: ((present: boolean) => void) | undefined) {
  useLayoutEffect(() => {
    if (!register) return;
    register(true);
    return () => register(false);
  }, [register]);
}
