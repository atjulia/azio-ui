import { describe, expect, it } from 'vitest';
import { getPageSlots } from './pages.js';

const slots = (page: number, pageCount: number, siblings = 1) =>
  getPageSlots(page, pageCount, siblings)
    .map((slot) => (typeof slot === 'number' ? slot : '…'))
    .join(' ');

describe('getPageSlots', () => {
  it('shows every page while they fit', () => {
    expect(slots(1, 1)).toBe('1');
    expect(slots(4, 7)).toBe('1 2 3 4 5 6 7');
  });

  it('keeps the ends, the current page and its neighbors', () => {
    expect(slots(1, 12)).toBe('1 2 3 4 5 … 12');
    expect(slots(4, 12)).toBe('1 2 3 4 5 … 12');
    expect(slots(5, 12)).toBe('1 … 4 5 6 … 12');
    expect(slots(8, 12)).toBe('1 … 7 8 9 … 12');
    expect(slots(9, 12)).toBe('1 … 8 9 10 11 12');
    expect(slots(20, 40, 2)).toBe('1 … 18 19 20 21 22 … 40');
    expect(slots(6, 12, 0)).toBe('1 … 6 … 12');
  });

  it('in every case, does not move the buttons, and does not hide a single page', () => {
    for (const siblings of [0, 1, 2])
      for (let pageCount = 1; pageCount <= 20; pageCount++)
        for (let page = 1; page <= pageCount; page++) {
          const result = getPageSlots(page, pageCount, siblings);
          const context = `page ${page} of ${pageCount}, ${siblings} siblings`;
          expect(result, context).toHaveLength(Math.min(pageCount, siblings * 2 + 5));
          expect(new Set(result).size, context).toBe(result.length);
          expect(result, context).toEqual(expect.arrayContaining([1, page, pageCount]));
          result.forEach((slot, index) => {
            const [previous, next] = [result[index - 1], result[index + 1]];
            if (typeof slot === 'string')
              expect(Number(next) - Number(previous), context).toBeGreaterThan(2);
            else if (typeof next === 'number') expect(next, context).toBe(slot + 1);
          });
        }
  });
});
