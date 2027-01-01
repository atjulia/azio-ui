'use client';

import { useCallback } from 'react';
import type { DragEvent, RefObject } from 'react';
import { placeAt, useReorder } from '../../utils/useReorder.js';
import { moveItem } from './moveItem.js';
import type { MoveResult, SortableListGroupList } from './moveItem.js';

interface DropTarget {
  list: string;
  /** The item goes before the one currently at this position. */
  before: number;
}

/** The place under the pointer, among the rows of the list that is inside `zone`. */
const placeIn = (zone: HTMLElement, clientY: number) =>
  placeAt(
    Array.from(zone.querySelector('.azio-sortable-list-row')?.parentElement?.children ?? []),
    clientY,
  );

/** Moving items within a list and between lists: what `SortableList` and `SortableListGroup` share. */
export function useSortableLists<List extends SortableListGroupList>(
  rootRef: RefObject<HTMLElement | null>,
  lists: readonly List[],
  onMove: (result: MoveResult<List>) => void,
) {
  const { dragging, draggingRef, dropTarget, setDropTarget, grab, release, allowDrop, refocus } =
    useReorder<DropTarget>(rootRef, 'azio-sortable-list-row', lists);

  // These keep their identity while a row is dragged, so that only the rows that change render again.
  const move = useCallback(
    (id: string, to: string, before: number) => {
      const result = moveItem(lists, id, to, before);
      if (result) onMove(result);
      return result !== null;
    },
    [lists, onMove],
  );

  const moveFromMenu = useCallback(
    (id: string, to: string, before: number) => {
      if (move(id, to, before)) refocus(id);
    },
    [move, refocus],
  );

  /** Events of the element where the items of a list can be dropped. */
  const receive = (list: string) => ({
    onDragEnter: allowDrop,
    onDragOver: (event: DragEvent<HTMLElement>) => {
      if (draggingRef.current === null) return;
      // Without this, the browser does not allow dropping here.
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      const before = placeIn(event.currentTarget, event.clientY);
      setDropTarget((current) =>
        current?.list === list && current.before === before ? current : { list, before },
      );
    },
    onDragLeave: (event: DragEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null))
        setDropTarget((current) => (current?.list === list ? null : current));
    },
    onDrop: (event: DragEvent<HTMLElement>) => {
      const id = draggingRef.current;
      if (id === null) return;
      event.preventDefault();
      // Not from `dropTarget`: in a quick drop, it has not been rendered yet.
      move(id, list, placeIn(event.currentTarget, event.clientY));
      // The row changes place on the page, and then `dragend` may not come.
      release();
      // Until the mouse moves, the browser takes it as still where the drag began, over another row.
      const root = rootRef.current!;
      root.dataset['dropped'] = '';
      document.addEventListener('pointermove', () => delete root.dataset['dropped'], {
        once: true,
      });
    },
  });

  // Where the row already is, there is nothing to indicate.
  const drop =
    dragging !== null &&
    dropTarget !== null &&
    moveItem(lists, dragging, dropTarget.list, dropTarget.before)
      ? dropTarget
      : null;

  return { lists, dragging, drop, receive, onMove: moveFromMenu, onGrab: grab, onRelease: release };
}

export type Sortable<List extends SortableListGroupList> = ReturnType<
  typeof useSortableLists<List>
>;
