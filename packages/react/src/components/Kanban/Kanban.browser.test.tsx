import { render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Kanban } from './Kanban.js';
import type { KanbanLabels, KanbanProps } from './Kanban.js';

type Card = { id: string; title: string };

const labels: KanbanLabels = {
  move: (card) => `Mover ${card}`,
  moveTo: (column) => `Mover para ${column}`,
  moveUp: 'Mover para cima',
  moveDown: 'Mover para baixo',
  moved: ({ card, column, position, total }) => `${card}: ${column}, ${position} de ${total}`,
  empty: 'Vazia',
};

function Example({ onMove }: { onMove?: KanbanProps<Card>['onChange'] }) {
  const [columns, setColumns] = useState<KanbanProps<Card>['columns']>([
    {
      id: 'a',
      title: 'A fazer',
      cards: ['Um', 'Dois', 'Três'].map((title) => ({ id: title, title })),
    },
    { id: 'b', title: 'Fazendo', cards: [{ id: 'Quatro', title: 'Quatro' }] },
    { id: 'c', title: 'Feito', cards: [] },
  ]);
  return (
    <Kanban
      label="Tarefas"
      columns={columns}
      onChange={(next, move) => {
        setColumns(next);
        onMove?.(next, move);
      }}
      getCardLabel={(card) => card.title}
      renderCard={(card) => <p style={{ margin: 0 }}>{card.title}</p>}
      labels={labels}
    />
  );
}

const column = (name: string) => screen.getByRole('region', { name });
const cardsOf = (name: string) =>
  Array.from(column(name).querySelectorAll('.azio-kanban__content')).map(
    (card) => card.textContent,
  );
const card = (title: string) =>
  screen.getByText(title, { selector: 'p' }).closest<HTMLElement>('li')!;
const mover = (title: string) => screen.getByRole('button', { name: `Mover ${title}` });

/** Solta no quarto de cima ou no de baixo do alvo. */
const drag = (source: HTMLElement, target: HTMLElement, at: 'top' | 'bottom' = 'top') => {
  const { width, height } = target.getBoundingClientRect();
  return userEvent.dragAndDrop(source, target, {
    targetPosition: { x: width / 2, y: height * (at === 'top' ? 0.2 : 0.8) },
  });
};

describe('Kanban no navegador', () => {
  it('arrasta para outra coluna, no lugar indicado', async () => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(card('Um'), card('Quatro'), 'bottom');
    expect(cardsOf('A fazer')).toEqual(['Dois', 'Três']);
    expect(cardsOf('Fazendo')).toEqual(['Quatro', 'Um']);
    expect(onMove).toHaveBeenCalledOnce();
    expect(onMove.mock.calls[0]![1]).toMatchObject({ from: 'a', to: 'b', index: 1 });
    expect(screen.getByRole('status')).toHaveTextContent('Um: Fazendo, 2 de 2');
    expect(document.querySelector('[data-dragging], [data-drop], [data-over]')).toBeNull();
  });

  it('arrasta para uma coluna vazia, em qualquer altura dela', async () => {
    render(<Example />);
    const { height } = column('A fazer').getBoundingClientRect();
    expect(column('Feito').getBoundingClientRect().height).toBeCloseTo(height, 0);
    await drag(card('Dois'), column('Feito'), 'bottom');
    expect(cardsOf('Feito')).toEqual(['Dois']);
  });

  it('reordena na mesma coluna; soltar no mesmo lugar não muda nada', async () => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(card('Três'), card('Um'));
    expect(cardsOf('A fazer')).toEqual(['Três', 'Um', 'Dois']);
    await drag(card('Um'), card('Dois'));
    expect(cardsOf('A fazer')).toEqual(['Três', 'Um', 'Dois']);
    expect(onMove).toHaveBeenCalledOnce();
  });

  it('arrasta também pelo botão, que mostra a alça', async () => {
    render(<Example />);
    await drag(mover('Um'), column('Feito'));
    expect(cardsOf('Feito')).toEqual(['Um']);
  });

  it('ignora o que é arrastado de fora', async () => {
    const onMove = vi.fn();
    render(
      <>
        <div draggable>Fora</div>
        <Example onMove={onMove} />
      </>,
    );
    await drag(screen.getByText('Fora'), card('Quatro'));
    expect(onMove).not.toHaveBeenCalled();
  });

  it('pelo teclado, o menu move, anuncia e mantém o foco no cartão', async () => {
    render(<Example />);
    mover('Um').focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(document.activeElement).toHaveTextContent('Mover para Fazendo'));
    await userEvent.keyboard('{Enter}');
    expect(cardsOf('Fazendo')).toEqual(['Um', 'Quatro']);
    expect(mover('Um')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('Um: Fazendo, 1 de 2');
  });

  it.each([
    ['Mover para baixo', 'Um', ['Dois', 'Um', 'Três']],
    ['Mover para cima', 'Três', ['Um', 'Três', 'Dois']],
  ])('%s troca com o vizinho', async (action, title, expected) => {
    render(<Example />);
    await userEvent.click(mover(title));
    await userEvent.click(within(card(title)).getByRole('menuitem', { name: action }));
    expect(cardsOf('A fazer')).toEqual(expected);
    expect(mover(title)).toHaveFocus();
  });

  it('nas pontas, a ordem que não faz sentido fica indisponível', async () => {
    render(<Example />);
    await userEvent.click(mover('Um'));
    const item = (name: string) => within(card('Um')).getByRole('menuitem', { name });
    expect(item('Mover para cima')).toHaveAttribute('aria-disabled', 'true');
    expect(item('Mover para baixo')).not.toHaveAttribute('aria-disabled');
  });

  it('em tela estreita, só o quadro rola na horizontal', async () => {
    await page.viewport(360, 500);
    const { container } = render(<Example />);
    const board = container.querySelector('.azio-kanban')!;
    expect(board.scrollWidth).toBeGreaterThan(board.clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await page.viewport(800, 500);
  });
});
