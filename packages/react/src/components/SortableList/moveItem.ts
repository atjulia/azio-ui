export interface SortableListMove<Item extends { id: string }> {
  item: Item;
  /** Position it had, starting at 0. */
  from: number;
  /** Final position, starting at 0. */
  to: number;
}

/**
 * Takes the item from where it is and puts it before the one currently at `before`.
 * Returns `null` if nothing would change.
 */
export function moveItem<Item extends { id: string }>(
  items: readonly Item[],
  id: string,
  before: number,
): { items: Item[]; move: SortableListMove<Item> } | null {
  const from = items.findIndex((item) => item.id === id);
  if (from === -1) return null;
  // Taking the item out moves the following ones up one position.
  const to = from < before ? before - 1 : before;
  if (to === from) return null;

  const item = items[from]!;
  const next = items.filter((other) => other !== item);
  next.splice(to, 0, item);
  return { items: next, move: { item, from, to } };
}
