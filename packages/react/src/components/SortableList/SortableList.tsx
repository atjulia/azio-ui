'use client';

import { memo, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import type { ComponentPropsWithRef, DragEvent, ReactNode } from 'react';
import { placeAt, useReorder } from '../../utils/useReorder.js';
import { warn } from '../../utils/warn.js';
import { List } from '../List/index.js';
import { SortableRowContext } from './SortableListRow.js';
import { moveItem } from './moveItem.js';
import type { SortableListMove } from './moveItem.js';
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

interface ItemProps<Item extends { id: string }> extends Pick<
  SortableListProps<Item>,
  'getItemLabel' | 'renderItem' | 'labels'
> {
  item: Item;
  index: number;
  total: number;
  drop: 'before' | 'after' | undefined;
  dragging: boolean;
  onMove: (id: string, before: number) => void;
  onGrab: (id: string) => void;
  onRelease: () => void;
}

/** While another item is dragged, its props do not change and it does not render. */
const SortableItem = memo(function SortableItem<Item extends { id: string }>({
  item,
  getItemLabel,
  renderItem,
  ...row
}: ItemProps<Item>) {
  return (
    <SortableRowContext value={{ ...row, id: item.id, label: getItemLabel(item) }}>
      {renderItem(item)}
    </SortableRowContext>
  );
}) as <Item extends { id: string }>(props: ItemProps<Item>) => ReactNode;

/**
 * A `List` in the order the person chooses. People drag the row, or use its handle to choose where to
 * move it: that is the way for the keyboard, the screen reader and anyone who cannot drag.
 *
 * It is controlled: keep the items in state and update them in `onChange`. For items that go through
 * stages, use a `Kanban`.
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
  // `dropTarget`: the dragged row goes before the one currently at this position.
  const { dragging, draggingRef, dropTarget, setDropTarget, grab, release, allowDrop, refocus } =
    useReorder<number>(rootRef, 'azio-sortable-list-row', items);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const list = rootRef.current!;
      if (Array.from(list.children).some((row) => !row.matches('.azio-sortable-list-row')))
        warn(
          'renderItem of SortableList has to return a SortableListRow. Other elements have no handle, ' +
            'and people cannot move them.',
          list,
        );
    }
  }, [items, renderItem]);

  // These keep their identity while a row is dragged, so that only the rows that change render again.
  const move = useCallback(
    (id: string, before: number) => {
      const result = moveItem(items, id, before);
      if (!result) return false;
      setAnnouncement(
        labels.moved({
          item: getItemLabel(result.move.item),
          position: result.move.to + 1,
          total: items.length,
        }),
      );
      onChange(result.items, result.move);
      return true;
    },
    [items, labels, getItemLabel, onChange],
  );

  const moveFromMenu = useCallback(
    (id: string, before: number) => {
      if (move(id, before)) refocus(id);
    },
    [move, refocus],
  );

  const placeOf = ({ currentTarget, clientY }: DragEvent<HTMLElement>) =>
    placeAt(Array.from(currentTarget.children), clientY);

  // Where the row already is, there is nothing to indicate.
  const drop =
    dragging !== null && dropTarget !== null && moveItem(items, dragging, dropTarget)
      ? dropTarget
      : null;

  return (
    <>
      <List
        {...props}
        ref={rootRef}
        onDragEnter={(event) => {
          onDragEnter?.(event);
          allowDrop(event);
        }}
        onDragOver={(event) => {
          onDragOver?.(event);
          if (draggingRef.current === null) return;
          // Without this, the browser does not allow dropping here.
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          setDropTarget(placeOf(event));
        }}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setDropTarget(null);
        }}
        onDrop={(event) => {
          onDrop?.(event);
          const id = draggingRef.current;
          if (id === null) return;
          event.preventDefault();
          // Not from `dropTarget`: in a quick drop, it has not been rendered yet.
          move(id, placeOf(event));
          // The row changes place on the page, and then `dragend` may not come.
          release();
          // Until the mouse moves, the browser takes it as still where the drag began, over another row.
          const list = event.currentTarget;
          list.dataset['dropped'] = '';
          document.addEventListener('pointermove', () => delete list.dataset['dropped'], {
            once: true,
          });
        }}
      >
        {items.map((item, index) => (
          <SortableItem
            key={item.id}
            item={item}
            index={index}
            total={items.length}
            drop={
              drop === index
                ? 'before'
                : drop === items.length && index === items.length - 1
                  ? 'after'
                  : undefined
            }
            dragging={dragging === item.id}
            getItemLabel={getItemLabel}
            renderItem={renderItem}
            labels={labels}
            onMove={moveFromMenu}
            onGrab={grab}
            onRelease={release}
          />
        ))}
      </List>
      <div role="status" className="azio-visually-hidden">
        {announcement}
      </div>
    </>
  );
}
