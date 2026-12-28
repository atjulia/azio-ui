export interface KanbanColumn<Card extends { id: string }> {
  id: string;
  title: string;
  /** In the order they appear. */
  cards: readonly Card[];
}

export interface KanbanMove<Card extends { id: string }> {
  card: Card;
  /** Source column. */
  from: string;
  /** Target column. Same as `from` when only the order changed. */
  to: string;
  /** Final position in the target column, starting at 0. */
  index: number;
}

/**
 * Takes the card from where it is and puts it before the one currently at `before` in the target column.
 * Returns `null` if nothing would change.
 */
export function moveCard<Card extends { id: string }>(
  columns: readonly KanbanColumn<Card>[],
  cardId: string,
  to: string,
  before: number,
): { columns: KanbanColumn<Card>[]; move: KanbanMove<Card> } | null {
  const source = columns.find(({ cards }) => cards.some(({ id }) => id === cardId));
  const target = columns.find(({ id }) => id === to);
  if (!source || !target) return null;

  const current = source.cards.findIndex(({ id }) => id === cardId);
  const card = source.cards[current]!;
  // In the same column, taking the card out moves the following ones up one position.
  const index = source === target && current < before ? before - 1 : before;
  if (source === target && index === current) return null;

  return {
    move: { card, from: source.id, to, index },
    columns: columns.map((column) => {
      if (column !== source && column !== target) return column;
      const cards = column.cards.filter(({ id }) => id !== cardId);
      if (column === target) cards.splice(index, 0, card);
      return { ...column, cards };
    }),
  };
}
