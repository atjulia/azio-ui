export interface SortableListGroupList<Item extends { id: string } = { id: string }> {
  id: string;
  /** Name of the list, for the menu of the items and the screen reader. */
  title: string;
  /** In the order they appear. */
  items: readonly Item[];
}

export type ItemOf<List extends SortableListGroupList> = List['items'][number];

export interface SortableListGroupMove<Item extends { id: string }> {
  item: Item;
  /** Source list. */
  from: string;
  /** Target list. Same as `from` when only the order changed. */
  to: string;
  /** Final position in the target list, starting at 0. */
  index: number;
}

export interface MoveResult<List extends SortableListGroupList> {
  lists: List[];
  move: SortableListGroupMove<ItemOf<List>>;
}

/**
 * Takes the item from where it is and puts it before the one currently at `before` in the target list.
 * Returns `null` if nothing would change.
 */
export function moveItem<List extends SortableListGroupList>(
  lists: readonly List[],
  itemId: string,
  to: string,
  before: number,
): MoveResult<List> | null {
  const source = lists.find(({ items }) => items.some(({ id }) => id === itemId));
  const target = lists.find(({ id }) => id === to);
  if (!source || !target) return null;

  const current = source.items.findIndex(({ id }) => id === itemId);
  const item = source.items[current]!;
  // In the same list, taking the item out moves the following ones up one position.
  const index = source === target && current < before ? before - 1 : before;
  if (source === target && index === current) return null;

  return {
    move: { item, from: source.id, to, index },
    lists: lists.map((list) => {
      if (list !== source && list !== target) return list;
      const items = list.items.filter((other) => other !== item);
      if (list === target) items.splice(index, 0, item);
      return { ...list, items };
    }),
  };
}
