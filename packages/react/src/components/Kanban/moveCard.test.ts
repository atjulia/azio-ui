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
    ['para o início de outra coluna', '1', 'b', 0, '23|14|', 0],
    ['para o fim de outra coluna', '1', 'b', 1, '23|41|', 1],
    ['para uma coluna vazia', '2', 'c', 0, '13|4|2', 0],
    ['para baixo na mesma coluna', '1', 'a', 2, '213|4|', 1],
    ['para o fim da mesma coluna', '1', 'a', 3, '231|4|', 2],
    ['para cima na mesma coluna', '3', 'a', 0, '312|4|', 0],
  ])('%s', (_, card, to, before, expected, index) => {
    const result = moveCard(board, card, to, before);
    expect(order(result)).toBe(expected);
    expect(result?.move).toMatchObject({ card: { id: card }, to, index });
  });

  it.each([
    ['antes de si mesmo', '2', 'a', 1],
    ['logo depois de si mesmo', '2', 'a', 2],
    ['cartão que não existe', '9', 'a', 0],
    ['coluna que não existe', '1', 'z', 0],
  ])('não muda nada: %s', (_, card, to, before) => {
    expect(moveCard(board, card, to, before)).toBeNull();
  });

  it('não altera os dados recebidos nem copia as colunas que não mudaram', () => {
    const before = structuredClone(board);
    const result = moveCard(board, '1', 'b', 0);
    expect(board).toEqual(before);
    expect(result?.columns[2]).toBe(board[2]);
  });
});
