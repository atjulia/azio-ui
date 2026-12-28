'use client';

import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithRef, DragEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from '../Menu/index.js';
import { moveCard } from './moveCard.js';
import type { KanbanColumn, KanbanMove } from './moveCard.js';
import './Kanban.css';

export interface KanbanLabels {
  /** Name of the move button, such as "Move Review contract". */
  move: (card: string) => string;
  /** Such as "Move to Done". */
  moveTo: (column: string) => string;
  moveUp: string;
  moveDown: string;
  /** Read by the screen reader after a move, such as "Review contract: Done, 1 of 3". */
  moved: (result: { card: string; column: string; position: number; total: number }) => string;
  /** Shown in a column with no cards. */
  empty: ReactNode;
}

export type KanbanVariant = 'contained' | 'plain';

export interface KanbanProps<Card extends { id: string }> extends Omit<
  ComponentPropsWithRef<'div'>,
  'onChange' | 'children' | 'role' | 'aria-label'
> {
  /** Name of the board for the screen reader. */
  label: string;
  /** Columns and cards, in order. Card `id`s are unique across the whole board. */
  columns: readonly KanbanColumn<Card>[];
  /** Receives the columns with the card already in its new place, and what changed. */
  onChange: (columns: KanbanColumn<Card>[], move: KanbanMove<Card>) => void;
  /** Short name of the card, used in the `labels` texts. */
  getCardLabel: (card: Card) => string;
  renderCard: (card: Card) => ReactNode;
  labels: KanbanLabels;
  /**
   * Replaces the title and the count of a column. The column is still announced by its `title`; keep
   * a heading here if people navigate the page by headings.
   */
  renderColumnHeader?: (column: KanbanColumn<Card>) => ReactNode;
  /** Goes after the cards and stays in view when the column scrolls, such as an "Add" button. */
  renderColumnFooter?: (column: KanbanColumn<Card>) => ReactNode;
  /** `plain` removes the frame of the columns: the cards sit directly on the page. */
  variant?: KanbanVariant;
  /** Heading level of the column titles on the page. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

interface DropTarget {
  column: string;
  /** The card goes before the one currently at this position. */
  before: number;
}

/**
 * Board of cards in columns. People drag the card, or use its button to choose where to move it: that
 * is the way for the keyboard, the screen reader and anyone who cannot drag.
 *
 * It is controlled: keep the columns in state and update them in `onChange`. For a list without
 * stages, use a regular list.
 *
 * To customize it: `renderColumnHeader`, `renderColumnFooter`, `variant`, the tokens of your theme and
 * the `--azio-kanban-column-width` CSS variable.
 *
 * In `renderCard`, use `KanbanCard` for the ready-made look, or your own content.
 *
 * ```tsx
 * <Kanban
 *   label="Tasks"
 *   columns={columns}
 *   onChange={setColumns}
 *   getCardLabel={(task) => task.title}
 *   renderCard={(task) => task.title}
 *   labels={labels}
 * />
 * ```
 */
export function Kanban<Card extends { id: string }>({
  label,
  columns,
  onChange,
  getCardLabel,
  renderCard,
  labels,
  renderColumnHeader,
  renderColumnFooter,
  variant = 'contained',
  headingLevel = 3,
  className,
  ref,
  onDragLeave,
  ...props
}: KanbanProps<Card>) {
  const id = useId();
  const Heading = `h${headingLevel}` as const;
  const rootRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => rootRef.current!, []);

  const [announcement, setAnnouncement] = useState('');
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  // Valid from the first event, before the next render. Empty: what is being dragged is not ours.
  const draggingRef = useRef<string | null>(null);
  const pressedRef = useRef<Element | null>(null);

  // A card loses focus when it changes place: after a move from the menu, focus returns to its button.
  const refocusRef = useRef<string | null>(null);
  useLayoutEffect(() => {
    const cardId = refocusRef.current;
    refocusRef.current = null;
    if (cardId === null || document.activeElement !== document.body) return;
    Array.from(rootRef.current!.querySelectorAll<HTMLElement>('.azio-kanban__card'))
      .find((card) => card.dataset['card'] === cardId)
      ?.querySelector<HTMLElement>('.azio-kanban__move')
      ?.focus();
  }, [columns]);

  const move = (cardId: string, to: string, before: number) => {
    const result = moveCard(columns, cardId, to, before);
    if (!result) return false;
    const target = result.columns.find((column) => column.id === to)!;
    setAnnouncement(
      labels.moved({
        card: getCardLabel(result.move.card),
        column: target.title,
        position: result.move.index + 1,
        total: target.cards.length,
      }),
    );
    onChange(result.columns, result.move);
    return true;
  };

  const moveFromMenu = (cardId: string, to: string, before: number) => {
    if (move(cardId, to, before)) refocusRef.current = cardId;
  };

  const endDrag = () => {
    draggingRef.current = null;
    setDragging(null);
    setDropTarget(null);
  };

  /** The place under the pointer, among the cards of the column. */
  const placeOf = (event: DragEvent<HTMLElement>) => {
    const cards = Array.from(event.currentTarget.querySelectorAll('.azio-kanban__card'));
    const next = cards.findIndex((card) => {
      const { top, height } = card.getBoundingClientRect();
      return event.clientY < top + height / 2;
    });
    return next === -1 ? cards.length : next;
  };

  const handleDragOver = (event: DragEvent<HTMLElement>, column: string) => {
    if (draggingRef.current === null) return;
    // Without this, the browser does not allow dropping here.
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const before = placeOf(event);
    setDropTarget((current) =>
      current?.column === column && current.before === before ? current : { column, before },
    );
  };

  // Where the card already is, there is nothing to indicate.
  const changes =
    dragging !== null &&
    dropTarget !== null &&
    moveCard(columns, dragging, dropTarget.column, dropTarget.before) !== null;

  return (
    <>
      <div
        {...props}
        ref={rootRef}
        role="group"
        aria-label={label}
        className={cx('azio-kanban', className)}
        data-variant={variant}
        onDragLeave={(event) => {
          onDragLeave?.(event);
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setDropTarget(null);
        }}
      >
        {columns.map((column, columnIndex) => {
          const titleId = `azio-kanban-${id}-${columnIndex}`;
          const isTarget = changes && dropTarget.column === column.id;

          return (
            <section
              key={column.id}
              {...(renderColumnHeader
                ? { 'aria-label': column.title }
                : { 'aria-labelledby': titleId })}
              className="azio-kanban__column"
              data-over={isTarget || undefined}
              onDragOver={(event) => handleDragOver(event, column.id)}
              onDrop={(event) => {
                const cardId = draggingRef.current;
                if (cardId === null) return;
                event.preventDefault();
                // Not from `dropTarget`: in a quick drop, it has not been rendered yet.
                move(cardId, column.id, placeOf(event));
                // The card changes place on the page, and then `dragend` may not come.
                endDrag();
              }}
            >
              <header className="azio-kanban__header">
                {renderColumnHeader ? (
                  renderColumnHeader(column)
                ) : (
                  <>
                    <Heading id={titleId} className="azio-kanban__title">
                      {column.title}
                    </Heading>
                    <span className="azio-kanban__count">{column.cards.length}</span>
                  </>
                )}
              </header>

              {column.cards.length === 0 ? (
                <div className="azio-kanban__empty">{labels.empty}</div>
              ) : (
                // `role`: without markers, Safari stops treating it as a list.
                // eslint-disable-next-line jsx-a11y/no-redundant-roles
                <ul role="list" className="azio-kanban__list">
                  {column.cards.map((card, index) => {
                    const cardLabel = getCardLabel(card);
                    const isLast = index === column.cards.length - 1;
                    const drop = !isTarget
                      ? undefined
                      : dropTarget.before === index
                        ? 'before'
                        : isLast && dropTarget.before > index
                          ? 'after'
                          : undefined;

                    return (
                      // Dragging is a shortcut: the menu does the same from the keyboard.

                      <li
                        key={card.id}
                        draggable
                        className="azio-kanban__card"
                        data-card={card.id}
                        data-dragging={dragging === card.id || undefined}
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
                          event.dataTransfer.setData('text/plain', cardLabel);
                          draggingRef.current = card.id;
                          // After the browser takes its picture of the card, which is still intact.
                          requestAnimationFrame(() => setDragging(draggingRef.current));
                        }}
                        onDragEnd={endDrag}
                      >
                        <div className="azio-kanban__content">{renderCard(card)}</div>
                        <Menu>
                          <MenuTrigger
                            variant="ghost"
                            size="sm"
                            aria-label={labels.move(cardLabel)}
                            className="azio-kanban__move"
                          >
                            <svg
                              aria-hidden="true"
                              width="16"
                              height="16"
                              viewBox="0 0 16 16"
                              fill="currentColor"
                            >
                              <path d="M6 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 2.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM6 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 6.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM6 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM10 10.75a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z" />
                            </svg>
                          </MenuTrigger>
                          <MenuList align="end">
                            {columns
                              .filter((other) => other !== column)
                              .map((other) => (
                                <MenuItem
                                  key={other.id}
                                  onClick={() => moveFromMenu(card.id, other.id, 0)}
                                >
                                  {labels.moveTo(other.title)}
                                </MenuItem>
                              ))}
                            {columns.length > 1 && <MenuSeparator />}
                            <MenuItem
                              disabled={index === 0}
                              onClick={() => moveFromMenu(card.id, column.id, index - 1)}
                            >
                              {labels.moveUp}
                            </MenuItem>
                            <MenuItem
                              disabled={isLast}
                              onClick={() => moveFromMenu(card.id, column.id, index + 2)}
                            >
                              {labels.moveDown}
                            </MenuItem>
                          </MenuList>
                        </Menu>
                      </li>
                    );
                  })}
                </ul>
              )}
              {renderColumnFooter && (
                <div className="azio-kanban__footer">{renderColumnFooter(column)}</div>
              )}
            </section>
          );
        })}
      </div>
      <div role="status" className="azio-kanban-status">
        {announcement}
      </div>
    </>
  );
}
