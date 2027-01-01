'use client';

import { useCallback, useImperativeHandle, useRef, useState } from 'react';
import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { SortableLane } from './SortableLane.js';
import type { SortableListLabels } from './SortableList.js';
import type {
  ItemOf,
  MoveResult,
  SortableListGroupList,
  SortableListGroupMove,
} from './moveItem.js';
import { useSortableLists } from './useSortableLists.js';
import '../../styles/visually-hidden.css';
import './SortableList.css';

export interface SortableListGroupLabels extends Omit<SortableListLabels, 'moved'> {
  /** Such as "Move to Done". */
  moveTo: (list: string) => string;
  /** Read by the screen reader after a move, such as "Send the contract: Done, 1 of 3". */
  moved: (result: { item: string; list: string; position: number; total: number }) => string;
  /** Shown in a list with no items. */
  empty: ReactNode;
}

export interface SortableListGroupProps<List extends SortableListGroupList> extends Omit<
  ComponentPropsWithRef<'div'>,
  'onChange' | 'children'
> {
  /** The lists and their items, in order. Item `id`s are unique across all of them. */
  lists: readonly List[];
  /** Receives the lists with the item already in its new place, and what changed. */
  onChange: (lists: List[], move: SortableListGroupMove<ItemOf<List>>) => void;
  /** Short name of the item, used in the `labels` texts. */
  getItemLabel: (item: ItemOf<List>) => string;
  /** Returns a `SortableListRow`, which takes the same props and pieces as a `ListRow`. */
  renderItem: (item: ItemOf<List>) => ReactNode;
  /**
   * Places each list on the page, with its title and what goes around it. `rows` is the list, already
   * named after its `title`. An item can be dropped anywhere on what this returns.
   */
  renderList: (list: List, rows: ReactNode) => ReactNode;
  labels: SortableListGroupLabels;
}

/**
 * Sortable lists that exchange items, such as the tasks of each stage of a plan. People drag the row to
 * another list, or choose it in the menu of the handle.
 *
 * It is controlled: keep the lists in state and update them in `onChange`. For columns side by side,
 * use a `Kanban`.
 *
 * ```tsx
 * <SortableListGroup
 *   lists={stages}
 *   onChange={setStages}
 *   getItemLabel={(task) => task.title}
 *   renderItem={(task) => (
 *     <SortableListRow>
 *       <ListRowTitle>{task.title}</ListRowTitle>
 *     </SortableListRow>
 *   )}
 *   renderList={(stage, rows) => (
 *     <section aria-labelledby={stage.id}>
 *       <h2 id={stage.id}>{stage.title}</h2>
 *       {rows}
 *     </section>
 *   )}
 *   labels={labels}
 * />
 * ```
 */
export function SortableListGroup<List extends SortableListGroupList>({
  lists,
  onChange,
  getItemLabel,
  renderItem,
  renderList,
  labels,
  className,
  ref,
  ...props
}: SortableListGroupProps<List>) {
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current!, []);

  const [announcement, setAnnouncement] = useState('');
  const onMove = useCallback(
    ({ lists: next, move }: MoveResult<List>) => {
      const { title, items } = next.find(({ id }) => id === move.to)!;
      setAnnouncement(
        labels.moved({
          item: getItemLabel(move.item),
          list: title,
          position: move.index + 1,
          total: items.length,
        }),
      );
      onChange(next, move);
    },
    [labels, getItemLabel, onChange],
  );
  const sortable = useSortableLists(rootRef, lists, onMove);

  return (
    <>
      <div {...props} ref={rootRef} className={cx('azio-sortable-list-group', className)}>
        {lists.map((list) => (
          <div
            key={list.id}
            className="azio-sortable-list-group__list"
            {...sortable.receive(list.id)}
          >
            {renderList(
              list,
              list.items.length === 0 ? (
                <div
                  className="azio-list azio-sortable-list-group__empty"
                  data-over={sortable.drop?.list === list.id || undefined}
                >
                  {labels.empty}
                </div>
              ) : (
                <SortableLane
                  aria-label={list.title}
                  list={list}
                  sortable={sortable}
                  getItemLabel={getItemLabel}
                  renderItem={renderItem}
                  labels={labels}
                />
              ),
            )}
          </div>
        ))}
      </div>
      <div role="status" className="azio-visually-hidden">
        {announcement}
      </div>
    </>
  );
}
