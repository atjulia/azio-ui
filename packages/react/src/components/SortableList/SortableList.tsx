'use client';

import { useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { SortableLane } from './SortableLane.js';
import type { MoveResult, SortableListGroupList } from './moveItem.js';
import { useSortableLists } from './useSortableLists.js';
import '../../styles/visually-hidden.css';
import './SortableList.css';

export interface SortableListLabels {
  /** Name of the handle, such as "Move Send the contract". */
  move: (item: string) => string;
  moveUp: string;
  moveDown: string;
  moveToTop: string;
  moveToBottom: string;
  /** Read by the screen reader after a move, such as "Send the contract: 1 of 3". */
  moved: (result: { item: string; position: number; total: number }) => string;
}

export interface SortableListMove<Item extends { id: string }> {
  item: Item;
  /** Position it had, starting at 0. */
  from: number;
  /** Final position, starting at 0. */
  to: number;
}

export interface SortableListProps<Item extends { id: string }> extends Omit<
  ComponentPropsWithRef<'ul'>,
  'onChange' | 'children' | 'role'
> {
  /** In the order they appear. Each `id` is unique in the list. */
  items: readonly Item[];
  /** Receives the items with one of them already in its new place, and what changed. */
  onChange: (items: Item[], move: SortableListMove<Item>) => void;
  /** Short name of the item, used in the `labels` texts. */
  getItemLabel: (item: Item) => string;
  /** Returns a `SortableListRow`, which takes the same props and pieces as a `ListRow`. */
  renderItem: (item: Item) => ReactNode;
  labels: SortableListLabels;
}

/**
 * A `List` in the order the person chooses. People drag the row, or use its handle to choose where to
 * move it: that is the way for the keyboard, the screen reader and anyone who cannot drag.
 *
 * It is controlled: keep the items in state and update them in `onChange`. To move items between lists,
 * use a `SortableListGroup`, or a `Kanban` for columns side by side.
 *
 * ```tsx
 * <SortableList
 *   aria-label="Tasks"
 *   items={tasks}
 *   onChange={setTasks}
 *   getItemLabel={(task) => task.title}
 *   renderItem={(task) => (
 *     <SortableListRow>
 *       <ListRowTitle>{task.title}</ListRowTitle>
 *     </SortableListRow>
 *   )}
 *   labels={labels}
 * />
 * ```
 */
export function SortableList<Item extends { id: string }>({
  items,
  onChange,
  getItemLabel,
  renderItem,
  labels,
  ref,
  onDragEnter,
  onDragOver,
  onDragLeave,
  onDrop,
  ...props
}: SortableListProps<Item>) {
  const rootRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => rootRef.current!, []);

  const [announcement, setAnnouncement] = useState('');
  const lists = useMemo(() => [{ id: '', title: '', items }], [items]);
  const onMove = useCallback(
    ({ lists: [list], move: { item, index } }: MoveResult<SortableListGroupList<Item>>) => {
      setAnnouncement(
        labels.moved({ item: getItemLabel(item), position: index + 1, total: items.length }),
      );
      onChange([...list!.items], { item, from: items.indexOf(item), to: index });
    },
    [items, labels, getItemLabel, onChange],
  );
  const sortable = useSortableLists(rootRef, lists, onMove);
  const receive = sortable.receive('');

  return (
    <>
      <SortableLane
        {...props}
        ref={rootRef}
        list={lists[0]!}
        sortable={sortable}
        getItemLabel={getItemLabel}
        renderItem={renderItem}
        labels={labels}
        onDragEnter={(event) => {
          onDragEnter?.(event);
          receive.onDragEnter(event);
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          receive.onDragOver(event);
        }}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          receive.onDragLeave(event);
        }}
        onDrop={(event) => {
          onDrop?.(event);
          receive.onDrop(event);
        }}
      />
      <div role="status" className="azio-visually-hidden">
        {announcement}
      </div>
    </>
  );
}
