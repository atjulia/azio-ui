'use client';

import { useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import type { ComponentPropsWithRef, DragEvent, ReactNode } from 'react';
import { cx } from '../../utils/cx.js';
import { Menu, MenuItem, MenuList, MenuSeparator, MenuTrigger } from '../Menu/index.js';
import { moveCard } from './moveCard.js';
import type { KanbanColumn, KanbanMove } from './moveCard.js';
import './Kanban.css';

export interface KanbanLabels {
  /** Nome do botão de mover, como "Mover Revisar contrato". */
  move: (card: string) => string;
  /** Como "Mover para Concluído". */
  moveTo: (column: string) => string;
  moveUp: string;
  moveDown: string;
  /** Lido pelo leitor de tela depois de mover, como "Revisar contrato: Concluído, 1 de 3". */
  moved: (result: { card: string; column: string; position: number; total: number }) => string;
  /** Shown in a column with no cards. */
  empty: ReactNode;
}

export type KanbanVariant = 'contained' | 'plain';

export interface KanbanProps<Card extends { id: string }> extends Omit<
  ComponentPropsWithRef<'div'>,
  'onChange' | 'children' | 'role' | 'aria-label'
> {
  /** Nome do quadro para o leitor de tela. */
  label: string;
  /** Colunas e cartões, na ordem. Os `id` dos cartões são únicos no quadro inteiro. */
  columns: readonly KanbanColumn<Card>[];
  /** Recebe as colunas já com o cartão no novo lugar, e o que mudou. */
  onChange: (columns: KanbanColumn<Card>[], move: KanbanMove<Card>) => void;
  /** Nome curto do cartão, usado nos textos de `labels`. */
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
  /** `plain` tira a moldura das colunas: os cartões ficam direto sobre a página. */
  variant?: KanbanVariant;
  /** Nível do título das colunas na página. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

interface DropTarget {
  column: string;
  /** O cartão entra antes do que hoje está nesta posição. */
  before: number;
}

/**
 * Quadro de cartões em colunas. A pessoa arrasta o cartão, ou usa o botão dele para escolher aonde
 * mover: é o caminho do teclado, do leitor de tela e de quem não consegue arrastar.
 *
 * É controlado: guarde as colunas no estado e atualize em `onChange`. Para uma lista sem etapas, use
 * uma lista comum.
 *
 * To customize it: `renderColumnHeader`, `renderColumnFooter`, `variant`, the tokens of your theme and
 * the `--azio-kanban-column-width` CSS variable.
 *
 * Em `renderCard`, use `KanbanCard` para o visual pronto, ou o seu próprio conteúdo.
 *
 * ```tsx
 * <Kanban
 *   label="Tarefas"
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
  // Vale já no primeiro evento, antes do próximo render. Vazio: o que se arrasta não é daqui.
  const draggingRef = useRef<string | null>(null);
  const pressedRef = useRef<Element | null>(null);

  // Ao mudar de lugar, o cartão perde o foco: ele volta para o botão de quem moveu pelo menu.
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

  const handleDragOver = (event: DragEvent<HTMLElement>, column: string) => {
    if (draggingRef.current === null) return;
    // Sem isto, o navegador não deixa soltar aqui.
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    const cards = Array.from(event.currentTarget.querySelectorAll('.azio-kanban__card'));
    const next = cards.findIndex((card) => {
      const { top, height } = card.getBoundingClientRect();
      return event.clientY < top + height / 2;
    });
    const before = next === -1 ? cards.length : next;
    setDropTarget((current) =>
      current?.column === column && current.before === before ? current : { column, before },
    );
  };

  // Onde o cartão já está, não há o que indicar.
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
                if (dropTarget) move(cardId, dropTarget.column, dropTarget.before);
                // O cartão muda de lugar na página, e aí o `dragend` pode não vir.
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
                // `role`: sem marcadores, o Safari deixa de tratar como lista.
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
                      // O arrastar é um atalho: o menu faz o mesmo pelo teclado.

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
                          // Um link ou uma imagem dentro do cartão tem o próprio arrastar.
                          if (event.target !== event.currentTarget) return;
                          // Nos campos e no menu aberto, o gesto é de selecionar.
                          if (pressedRef.current?.closest('input, textarea, select, [popover]')) {
                            event.preventDefault();
                            return;
                          }
                          event.dataTransfer.effectAllowed = 'move';
                          // O Firefox só arrasta se houver dados.
                          event.dataTransfer.setData('text/plain', cardLabel);
                          draggingRef.current = card.id;
                          // Depois que o navegador fotografa o cartão, que ainda está inteiro.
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
