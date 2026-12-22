'use client';

import { useEffect } from 'react';
import type { ComponentPropsWithRef, RefObject } from 'react';

type ClosedBy = ComponentPropsWithRef<'dialog'>['closedby'];

/**
 * Reproduz `closedby` nos navegadores que ainda não o implementam. Onde há suporte, não faz
 * nada. Pode ser removido quando o atributo estiver em todos os navegadores suportados.
 */
export function useClosedByFallback(ref: RefObject<HTMLDialogElement | null>, closedBy: ClosedBy) {
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    if (closedBy === 'none') {
      const preventCancel = (event: Event) => {
        if (event.target === dialog) event.preventDefault();
      };
      // O Chrome ignora o cancelamento de `cancel` no segundo Esc seguido; barrar a tecla
      // cobre esse caso.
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
      // O clique no fundo tem o próprio dialog como alvo; as coordenadas o distinguem de um
      // clique no espaço interno.
      const isBackdrop = (event: MouseEvent) => {
        const box = dialog.getBoundingClientRect();
        const inside =
          event.clientX >= box.left &&
          event.clientX <= box.right &&
          event.clientY >= box.top &&
          event.clientY <= box.bottom;
        return event.target === dialog && !inside;
      };
      // O gesto precisa começar e terminar no fundo: selecionar texto e soltar fora não fecha.
      let startedOnBackdrop = false;
      const onPointerDown = (event: PointerEvent) => {
        startedOnBackdrop = isBackdrop(event);
      };
      const onClick = (event: MouseEvent) => {
        if (startedOnBackdrop && isBackdrop(event)) dialog.close();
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
