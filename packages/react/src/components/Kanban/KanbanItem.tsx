'use client';

import { memo, useRef } from 'react';
import type { ReactNode } from 'react';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from '../Menu/index.js';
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
  const pressedRef = useRef<Element | null>(null);
  const label = getCardLabel(card);

  return (
    // Dragging is a shortcut: the menu does the same from the keyboard.
    <li
      draggable
      className="azio-kanban__card"
      data-card={card.id}
      data-dragging={dragging || undefined}
      data-drop={drop}
      onPointerDown={(event) => {
        pressedRef.current = event.target as Element;
      }}
      onDragStart={(event) => {
        // A link or an image inside the card has its own dragging.
        if (event.target !== event.currentTarget) return;
        // In fields and in the open menu, the gesture is for selecting.
        if (pressedRef.current?.closest('input, textarea, select, [popover]')) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.effectAllowed = 'move';
        // Firefox only drags if there is data.
        event.dataTransfer.setData('text/plain', label);
        onGrab(card.id);
      }}
      onDragEnd={onRelease}
    >
      <div className="azio-kanban__content">{renderCard(card)}</div>
      <Menu>
        <MenuTrigger
          variant="ghost"
          size="sm"
          aria-label={labels.move(label)}
          className="azio-kanban__move"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M6 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM6 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM6 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" />
          </svg>
        </MenuTrigger>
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
