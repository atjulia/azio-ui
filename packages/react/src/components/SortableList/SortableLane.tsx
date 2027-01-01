'use client';

import { memo, useEffect, useImperativeHandle, useRef } from 'react';
import type { ReactNode } from 'react';
import { warn } from '../../utils/warn.js';
import { List } from '../List/index.js';
import type { ListProps } from '../List/index.js';
import { SortableRowContext } from './SortableListRow.js';
import type { SortableRowLabels } from './SortableListRow.js';
import type { ItemOf, SortableListGroupList } from './moveItem.js';
import type { Sortable } from './useSortableLists.js';

interface ItemProps<Item extends { id: string }> {
  item: Item;
  getItemLabel: (item: Item) => string;
  renderItem: (item: Item) => ReactNode;
  index: number;
  total: number;
  drop: 'before' | 'after' | undefined;
  dragging: boolean;
  labels: SortableRowLabels;
  list: string;
  lists: readonly SortableListGroupList[];
  onMove: (id: string, to: string, before: number) => void;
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

interface SortableLaneProps<L extends SortableListGroupList> extends ListProps {
  list: L;
  sortable: Sortable<L>;
  getItemLabel: (item: ItemOf<L>) => string;
  renderItem: (item: ItemOf<L>) => ReactNode;
  labels: SortableRowLabels;
}

/** One list and its rows: all of a `SortableList`, or one of those in a `SortableListGroup`. */
export function SortableLane<L extends SortableListGroupList>({
  list: { id, items },
  sortable: { lists, dragging, drop, onMove, onGrab, onRelease },
  getItemLabel,
  renderItem,
  labels,
  ref,
  ...props
}: SortableLaneProps<L>) {
  const listRef = useRef<HTMLUListElement>(null);
  useImperativeHandle(ref, () => listRef.current!, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') {
      const list = listRef.current!;
      if (Array.from(list.children).some((row) => !row.matches('.azio-sortable-list-row')))
        warn(
          'renderItem of SortableList has to return a SortableListRow. Other elements have no handle, ' +
            'and people cannot move them.',
          list,
        );
    }
  }, [items, renderItem]);

  const before = drop?.list === id ? drop.before : null;

  return (
    <List {...props} ref={listRef}>
      {items.map((item: ItemOf<L>, index) => (
        <SortableItem
          key={item.id}
          item={item}
          index={index}
          total={items.length}
          drop={
            before === index
              ? 'before'
              : before === items.length && index === items.length - 1
                ? 'after'
                : undefined
          }
          dragging={dragging === item.id}
          getItemLabel={getItemLabel}
          renderItem={renderItem}
          labels={labels}
          list={id}
          lists={lists}
          onMove={onMove}
          onGrab={onGrab}
          onRelease={onRelease}
        />
      ))}
    </List>
  );
}
