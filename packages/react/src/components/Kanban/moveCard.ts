export interface KanbanColumn<Card extends { id: string }> {
  id: string;
  title: string;
  /** Na ordem em que aparecem. */
  cards: readonly Card[];
}

export interface KanbanMove<Card extends { id: string }> {
  card: Card;
  /** Coluna de origem. */
  from: string;
  /** Coluna de destino. Igual a `from` quando só a ordem mudou. */
  to: string;
  /** Posição final na coluna de destino, a partir de 0. */
  index: number;
}

/**
 * Tira o cartão de onde está e o põe antes do que hoje ocupa `before` na coluna de destino.
 * Devolve `null` se nada mudaria.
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
  // Na mesma coluna, a saída do cartão puxa os seguintes uma posição.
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
