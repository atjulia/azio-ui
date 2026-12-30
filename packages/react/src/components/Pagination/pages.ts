/** A page, or a gap between pages, at the start or at the end. */
export type PageSlot = number | 'start' | 'end';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, index) => from + index);

/**
 * The pages to show: the first, the last, the current one and its `siblings` on each side. The number
 * of slots does not change from page to page, so the buttons stay in place. A gap always hides two
 * pages or more: with one, the page itself takes the same room.
 */
export function getPageSlots(page: number, pageCount: number, siblings: number): PageSlot[] {
  // First, last, current and the two gaps.
  const slots = siblings * 2 + 5;
  if (pageCount <= slots) return range(1, pageCount);

  // From the edge to the gap.
  const edge = slots - 2;
  const nearStart = page - siblings <= 3;
  const nearEnd = page + siblings >= pageCount - 2;
  if (nearStart) return [...range(1, edge), 'end', pageCount];
  if (nearEnd) return [1, 'start', ...range(pageCount - edge + 1, pageCount)];
  return [1, 'start', ...range(page - siblings, page + siblings), 'end', pageCount];
}
