'use client';

import { memo } from 'react';
import type { ReactNode } from 'react';
import { MoveTrigger } from '../../utils/MoveTrigger.js';
import { useDragSource } from '../../utils/useReorder.js';
import { Menu, MenuItem, MenuList, MenuSeparator } from '../Menu/index.js';
import type { KanbanLabels } from './Kanban.js';
import type { KanbanColumn } from './moveCard.js';

interface KanbanItemProps<Card extends { id: string }> {
  card: Card;
  index: number;
  column: KanbanColumn<Card>;
  columns: readonly KanbanColumn<Card>[];
  /** Side of this card where the dragged one would go. */
  drop: 'before' | 'after' | undefined;
  dragging: boolean;
  getCardLabel: (card: Card) => string;
  renderCard: (card: Card) => ReactNode;
  labels: KanbanLabels;
  onMove: (cardId: string, to: string, before: number) => void;
  onGrab: (cardId: string) => void;
  onRelease: () => void;
}

function Item<Card extends { id: string }>({
  card,
  index,
  column,
  columns,
  drop,
  dragging,
  getCardLabel,
  renderCard,
  labels,
  onMove,
  onGrab,
  onRelease,
}: KanbanItemProps<Card>) {
  const label = getCardLabel(card);
  const source = useDragSource({ id: card.id, label, onGrab, onRelease });

  return (
    // Dragging is a shortcut: the menu does the same from the keyboard.
    <li
      {...source}
      className="azio-reorder-item azio-kanban__card"
      data-item={card.id}
      data-dragging={dragging || undefined}
      data-drop={drop}
    >
      <div className="azio-kanban__content">{renderCard(card)}</div>
      <Menu>
        <MoveTrigger aria-label={labels.move(label)} className="azio-kanban__move" />
        <MenuList align="end">
          {columns
            .filter((other) => other !== column)
            .map((other) => (
              <MenuItem key={other.id} onClick={() => onMove(card.id, other.id, 0)}>
                {labels.moveTo(other.title)}
              </MenuItem>
            ))}
          {columns.length > 1 && <MenuSeparator />}
          <MenuItem disabled={index === 0} onClick={() => onMove(card.id, column.id, index - 1)}>
            {labels.moveUp}
          </MenuItem>
          <MenuItem
            disabled={index === column.cards.length - 1}
            onClick={() => onMove(card.id, column.id, index + 2)}
          >
            {labels.moveDown}
          </MenuItem>
        </MenuList>
      </Menu>
    </li>
  );
}

/** A card and its menu. While another card is dragged, its props do not change and it does not render. */
export const KanbanItem = memo(Item) as typeof Item;
