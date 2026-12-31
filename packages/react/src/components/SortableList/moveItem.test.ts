import { describe, expect, it } from 'vitest';
import { moveItem } from './moveItem.js';

const items = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
const orderAfter = (id: string, before: number) =>
  moveItem(items, id, before)
    ?.items.map((item) => item.id)
    .join('');

describe('moveItem', () => {
  it.each([
    ['c', 0, 'cabd'],
    ['c', 1, 'acbd'],
    ['a', 2, 'bacd'],
    ['a', 4, 'bcda'],
    ['b', 4, 'acdb'],
  ])('puts %s before position %i', (id, before, expected) => {
    expect(orderAfter(id, before)).toBe(expected);
  });

  it('says what moved, with the positions before and after', () => {
    expect(moveItem(items, 'a', 3)?.move).toEqual({ item: items[0], from: 0, to: 2 });
    expect(moveItem(items, 'd', 1)?.move).toEqual({ item: items[3], from: 3, to: 1 });
  });

  it('returns null when nothing would change', () => {
    expect(moveItem(items, 'b', 1)).toBeNull();
    expect(moveItem(items, 'b', 2)).toBeNull();
    expect(moveItem(items, 'x', 0)).toBeNull();
    expect(moveItem([], 'x', 0)).toBeNull();
  });

  it('does not change the received list', () => {
    moveItem(items, 'd', 0);
    expect(items.map(({ id }) => id).join('')).toBe('abcd');
  });
});
