'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { DragEvent, MouseEvent, RefObject } from 'react';

/**
 * What the components whose items change place have in common: which one is being dragged, where it
 * would go, and the focus after a move.
 *
 * Each item has `itemClass`, its id in `data-item`, and a `MoveTrigger`. `order` changes with every move.
 */
export function useReorder<Target>(
  rootRef: RefObject<HTMLElement | null>,
  itemClass: string,
  order: unknown,
) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<Target | null>(null);
  // Valid from the first event, before the next render. Empty: what is being dragged is not ours.
  const draggingRef = useRef<string | null>(null);

  // An item loses focus when it changes place: after a move from the menu, focus returns to its button.
  const refocusRef = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = refocusRef.current;
    refocusRef.current = null;
    if (id === null || document.activeElement !== document.body) return;
    Array.from(rootRef.current!.querySelectorAll<HTMLElement>(`.${itemClass}`))
      .find((item) => item.dataset['item'] === id)
      ?.querySelector<HTMLElement>('.azio-reorder-handle')
      ?.focus();
  }, [rootRef, itemClass, order]);

  const refocus = useCallback((id: string) => {
    refocusRef.current = id;
  }, []);

  const grab = useCallback((id: string) => {
    draggingRef.current = id;
    // After the browser takes its picture of the item, which is still intact.
    requestAnimationFrame(() => setDragging(draggingRef.current));
  }, []);

  const release = useCallback(() => {
    draggingRef.current = null;
    setDragging(null);
    setDropTarget(null);
  }, []);

  // Safari sends no `dragover` on the move that enters another element: without this, a drop right then
  // is lost.
  const allowDrop = useCallback((event: DragEvent) => {
    if (draggingRef.current !== null) event.preventDefault();
  }, []);

  return { dragging, draggingRef, dropTarget, setDropTarget, grab, release, allowDrop, refocus };
}

/** The place at this height: the half of an item decides between before and after it. */
export function placeAt(items: Element[], clientY: number) {
  const next = items.findIndex((item) => {
    const { top, height } = item.getBoundingClientRect();
    return clientY < top + height / 2;
  });
  return next === -1 ? items.length : next;
}

interface DragSource {
  id: string;
  /** What the item is as text, for whoever receives it outside the page. */
  label: string;
  onGrab: (id: string) => void;
  onRelease: () => void;
}

/** Props of an item that can be dragged. */
export function useDragSource({ id, label, onGrab, onRelease }: DragSource) {
  const pressedRef = useRef<Element | null>(null);

  const press = (event: MouseEvent<HTMLElement>) => {
    const pressed = event.target as Element;
    pressedRef.current = pressed;
    // A link that covers the item would be dragged in its place.
    pressed.closest('a.azio-cover')?.setAttribute('draggable', 'false');
  };

  return {
    draggable: true,
    onPointerDown: press,
    // After a drag, WebKit skips the next `pointerdown`.
    onMouseDown: press,
    onDragStart: (event: DragEvent<HTMLElement>) => {
      // A link or an image inside the item has its own dragging.
      if (event.target !== event.currentTarget) return;
      // In fields and in the open menu, the gesture is for selecting.
      if (pressedRef.current?.closest('input, textarea, select, [popover]')) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.effectAllowed = 'move';
      // Firefox only drags if there is data.
      event.dataTransfer.setData('text/plain', label);
      onGrab(id);
    },
    onDragEnd: onRelease,
  };
}
