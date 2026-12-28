import { describe, expect, it } from 'vitest';
import { moveCard } from './moveCard.js';

const board = [
  { id: 'a', title: 'A', cards: [{ id: '1' }, { id: '2' }, { id: '3' }] },
  { id: 'b', title: 'B', cards: [{ id: '4' }] },
  { id: 'c', title: 'C', cards: [] },
];
const order = (result: ReturnType<typeof moveCard>) =>
  result?.columns.map(({ cards }) => cards.map(({ id }) => id).join('')).join('|');

describe('moveCard', () => {
  it.each([
    ['to the start of another column', '1', 'b', 0, '23|14|', 0],
    ['to the end of another column', '1', 'b', 1, '23|41|', 1],
    ['to an empty column', '2', 'c', 0, '13|4|2', 0],
    ['down in the same column', '1', 'a', 2, '213|4|', 1],
    ['to the end of the same column', '1', 'a', 3, '231|4|', 2],
    ['up in the same column', '3', 'a', 0, '312|4|', 0],
  ])('%s', (_, card, to, before, expected, index) => {
    const result = moveCard(board, card, to, before);
    expect(order(result)).toBe(expected);
    expect(result?.move).toMatchObject({ card: { id: card }, to, index });
  });

  it.each([
    ['before itself', '2', 'a', 1],
    ['right after itself', '2', 'a', 2],
    ['card that does not exist', '9', 'a', 0],
    ['column that does not exist', '1', 'z', 0],
  ])('changes nothing: %s', (_, card, to, before) => {
    expect(moveCard(board, card, to, before)).toBeNull();
  });

  it('does not change the data it receives or copy the columns that did not change', () => {
    const before = structuredClone(board);
    const result = moveCard(board, '1', 'b', 0);
    expect(board).toEqual(before);
    expect(result?.columns[2]).toBe(board[2]);
  });
});
