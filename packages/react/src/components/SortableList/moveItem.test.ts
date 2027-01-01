import { describe, expect, it } from 'vitest';
import { moveItem } from './moveItem.js';

const list = (id: string, items: string) => ({
  id,
  title: id.toUpperCase(),
  note: `about ${id}`,
  items: items.split('').map((item) => ({ id: item })),
});
const lists = [list('one', 'abcd'), list('two', 'xy'), list('none', '')];
const order = (result: readonly { items: readonly { id: string }[] }[] | undefined) =>
  result?.map(({ items }) => items.map(({ id }) => id).join('')).join('|');

describe('moveItem', () => {
  it.each([
    ['c', 0, 'cabd'],
    ['c', 1, 'acbd'],
    ['a', 2, 'bacd'],
    ['a', 4, 'bcda'],
    ['b', 4, 'acdb'],
  ])('puts %s before position %i of its list', (id, before, expected) => {
    expect(order(moveItem(lists, id, 'one', before)?.lists)).toBe(`${expected}|xy|`);
  });

  it.each([
    ['b', 'two', 0, 'acd|bxy|'],
    ['b', 'two', 1, 'acd|xby|'],
    ['b', 'two', 2, 'acd|xyb|'],
    ['y', 'one', 4, 'abcdy|x|'],
    ['a', 'none', 0, 'bcd|xy|a'],
  ])('takes %s to %s, before position %i', (id, to, before, expected) => {
    expect(order(moveItem(lists, id, to, before)?.lists)).toBe(expected);
  });

  it('says what moved, from where and to where', () => {
    const item = lists[0]!.items[0];
    expect(moveItem(lists, 'a', 'one', 3)?.move).toEqual({
      item,
      from: 'one',
      to: 'one',
      index: 2,
    });
    expect(moveItem(lists, 'a', 'two', 1)?.move).toEqual({
      item,
      from: 'one',
      to: 'two',
      index: 1,
    });
  });

  it('returns null when nothing would change', () => {
    expect(moveItem(lists, 'b', 'one', 1)).toBeNull();
    expect(moveItem(lists, 'b', 'one', 2)).toBeNull();
    expect(moveItem(lists, '?', 'one', 0)).toBeNull();
    expect(moveItem(lists, 'b', '?', 0)).toBeNull();
    expect(moveItem([], 'b', 'one', 0)).toBeNull();
  });

  it('keeps the other data of the lists, the lists that did not change, and what it received', () => {
    const before = structuredClone(lists);
    const result = moveItem(lists, 'a', 'two', 0)!.lists;
    expect(result.map(({ note }) => note)).toEqual(['about one', 'about two', 'about none']);
    expect(result[2]).toBe(lists[2]);
    expect(lists).toEqual(before);
  });
});
