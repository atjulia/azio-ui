'use client';

import { createContext, useContext } from 'react';
import { MoveTrigger } from '../../utils/MoveTrigger.js';
import { cx } from '../../utils/cx.js';
import { useDragSource } from '../../utils/useReorder.js';
import { ListRow } from '../List/index.js';
import type { ListRowProps } from '../List/index.js';
import { Menu, MenuItem, MenuList } from '../Menu/index.js';
import type { SortableListLabels } from './SortableList.js';

interface SortableRowContextValue {
  id: string;
  label: string;
  index: number;
  total: number;
  /** Side of this row where the dragged one would go. */
  drop: 'before' | 'after' | undefined;
  dragging: boolean;
  labels: SortableListLabels;
  onMove: (id: string, before: number) => void;
  onGrab: (id: string) => void;
  onRelease: () => void;
}

export const SortableRowContext = createContext<SortableRowContextValue | null>(null);

export type SortableListRowProps = Omit<ListRowProps, 'draggable'>;

/** A `ListRow` that changes place. The handle goes after what you put in `end`. */
export function SortableListRow({
  end,
  onPointerDown,
  onMouseDown,
  onDragStart,
  onDragEnd,
  className,
  ...props
}: SortableListRowProps) {
  const row = useContext(SortableRowContext);
  if (!row) throw new Error('SortableListRow must be inside a SortableList.');
  const { id, label, index, total, drop, dragging, labels, onMove, onGrab, onRelease } = row;
  const source = useDragSource({ id, label, onGrab, onRelease });
  // Alone, there is nowhere to go.
  const movable = total > 1;

  return (
    // Dragging is a shortcut: the menu does the same from the keyboard.
    <ListRow
      {...props}
      className={cx('azio-reorder-item azio-sortable-list-row', className)}
      data-item={id}
      data-dragging={dragging || undefined}
      data-drop={drop}
      draggable={movable}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        source.onPointerDown(event);
      }}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        source.onMouseDown(event);
      }}
      onDragStart={(event) => {
        onDragStart?.(event);
        source.onDragStart(event);
      }}
      onDragEnd={(event) => {
        onDragEnd?.(event);
        source.onDragEnd();
      }}
      end={
        movable ? (
          <>
            {end}
            <Menu>
              <MoveTrigger aria-label={labels.move(label)} />
              <MenuList align="end">
                <MenuItem disabled={index === 0} onClick={() => onMove(id, index - 1)}>
                  {labels.moveUp}
                </MenuItem>
                <MenuItem disabled={index === total - 1} onClick={() => onMove(id, index + 2)}>
                  {labels.moveDown}
                </MenuItem>
                {/* With two rows, these would repeat the ones above. */}
                {total > 2 && (
                  <>
                    <MenuItem disabled={index === 0} onClick={() => onMove(id, 0)}>
                      {labels.moveToTop}
                    </MenuItem>
                    <MenuItem disabled={index === total - 1} onClick={() => onMove(id, total)}>
                      {labels.moveToBottom}
                    </MenuItem>
                  </>
                )}
              </MenuList>
            </Menu>
          </>
        ) : (
          end
        )
      }
    />
  );
}
