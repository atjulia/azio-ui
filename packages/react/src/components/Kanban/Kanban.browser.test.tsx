import { render, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { Kanban } from './Kanban.js';
import type { KanbanLabels, KanbanProps } from './Kanban.js';
import { StepProgress } from '../StepProgress/StepProgress.js';
import { KanbanCard, KanbanCardHeader, KanbanCardTitle } from './KanbanCard.js';

type Card = { id: string; title: string };

const labels: KanbanLabels = {
  move: (card) => `Move ${card}`,
  moveTo: (column) => `Move to ${column}`,
  moveUp: 'Move up',
  moveDown: 'Move down',
  moved: ({ card, column, position, total }) => `${card}: ${column}, ${position} of ${total}`,
  empty: 'Empty',
};

interface ExampleProps {
  onMove?: KanbanProps<Card>['onChange'];
  onRenderCard?: (title: string) => void;
  /** Shown in each card, after its title. */
  extra?: (title: string) => React.ReactNode;
}

function Example({ onMove, onRenderCard, extra }: ExampleProps) {
  const [columns, setColumns] = useState<KanbanProps<Card>['columns']>([
    {
      id: 'a',
      title: 'To do',
      cards: ['One', 'Two', 'Three'].map((title) => ({ id: title, title })),
    },
    { id: 'b', title: 'Doing', cards: [{ id: 'Four', title: 'Four' }] },
    { id: 'c', title: 'Done', cards: [] },
  ]);
  return (
    <Kanban
      label="Tasks"
      columns={columns}
      onChange={(next, move) => {
        setColumns(next);
        onMove?.(next, move);
      }}
      getCardLabel={(card) => card.title}
      renderCard={(card) => {
        onRenderCard?.(card.title);
        return (
          <>
            <p style={{ margin: 0 }}>{card.title}</p>
            {extra?.(card.title)}
          </>
        );
      }}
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
const mover = (title: string) => screen.getByRole('button', { name: `Move ${title}` });

/** Drops on the top or the bottom quarter of the target. */
const drag = (source: HTMLElement, target: HTMLElement, at: 'top' | 'bottom' = 'top') => {
  const { width, height } = target.getBoundingClientRect();
  return userEvent.dragAndDrop(source, target, {
    targetPosition: { x: width / 2, y: height * (at === 'top' ? 0.2 : 0.8) },
  });
};

/** A drag event at the top left corner of the element. */
const fire = (type: string, element: Element) => {
  const { left, top } = element.getBoundingClientRect();
  element.dispatchEvent(
    new DragEvent(type, {
      bubbles: true,
      cancelable: true,
      clientX: left + 5,
      clientY: top + 5,
      dataTransfer: new DataTransfer(),
    }),
  );
};

describe('Kanban in the browser', () => {
  it('drags to another column, to the indicated place', async () => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(card('One'), card('Four'), 'bottom');
    expect(cardsOf('To do')).toEqual(['Two', 'Three']);
    expect(cardsOf('Doing')).toEqual(['Four', 'One']);
    expect(onMove).toHaveBeenCalledOnce();
    expect(onMove.mock.calls[0]![1]).toMatchObject({ from: 'a', to: 'b', index: 1 });
    expect(screen.getByRole('status')).toHaveTextContent('One: Doing, 2 of 2');
    expect(document.querySelector('[data-dragging], [data-drop], [data-over]')).toBeNull();
  });

  it('a quick drop, before the next render, goes where the pointer is', async () => {
    render(<Example />);
    fire('dragstart', card('Two'));
    fire('dragover', column('Done'));
    fire('drop', column('Done'));
    await vi.waitFor(() => expect(cardsOf('Done')).toEqual(['Two']));
  });

  it('a drop right after entering another element counts', async () => {
    render(<Example />);
    await userEvent.dragAndDrop(card('One'), card('Four'), { steps: 2 });
    expect(cardsOf('To do')).toEqual(['Two', 'Three']);
    expect(cardsOf('Doing')).toContain('One');
  });

  it('while dragging, renders only the cards that change', async () => {
    const onRenderCard = vi.fn();
    render(<Example onRenderCard={onRenderCard} />);
    onRenderCard.mockClear();
    fire('dragstart', card('One'));
    await vi.waitFor(() => expect(card('One')).toHaveAttribute('data-dragging'));
    fire('dragover', column('Doing'));
    await vi.waitFor(() => expect(card('Four')).toHaveAttribute('data-drop', 'before'));
    expect(onRenderCard.mock.calls.flat()).toEqual(['One', 'Four']);
    fire('dragend', card('One'));
  });

  it('drags to an empty column, at any height of it', async () => {
    render(<Example />);
    const { height } = column('To do').getBoundingClientRect();
    expect(column('Done').getBoundingClientRect().height).toBeCloseTo(height, 0);
    await drag(card('Two'), column('Done'), 'bottom');
    expect(cardsOf('Done')).toEqual(['Two']);
  });

  it('reorders in the same column; dropping in the same place changes nothing', async () => {
    const onMove = vi.fn();
    render(<Example onMove={onMove} />);
    await drag(card('Three'), card('One'));
    expect(cardsOf('To do')).toEqual(['Three', 'One', 'Two']);
    await drag(card('One'), card('Two'));
    expect(cardsOf('To do')).toEqual(['Three', 'One', 'Two']);
    expect(onMove).toHaveBeenCalledOnce();
  });

  it('also drags by the button, which shows the handle', async () => {
    render(<Example />);
    await drag(mover('One'), column('Done'));
    expect(cardsOf('Done')).toEqual(['One']);
  });

  it('in a field, the gesture selects text, even right after a drag', async () => {
    const onMove = vi.fn();
    render(
      <Example
        onMove={onMove}
        extra={(title) => <input aria-label={`Note ${title}`} defaultValue="some text" />}
      />,
    );
    await drag(card('One'), card('Four'));
    onMove.mockClear();
    await drag(screen.getByRole('textbox', { name: 'Note Two' }), column('Done'));
    expect(onMove).not.toHaveBeenCalled();
  });

  it('ignores what is dragged from outside', async () => {
    const onMove = vi.fn();
    render(
      <>
        <div draggable>Outside</div>
        <Example onMove={onMove} />
      </>,
    );
    await drag(screen.getByText('Outside'), card('Four'));
    expect(onMove).not.toHaveBeenCalled();
  });

  it('from the keyboard, the menu moves, announces and keeps the focus on the card', async () => {
    render(<Example />);
    mover('One').focus();
    await userEvent.keyboard('{Enter}');
    await vi.waitFor(() => expect(document.activeElement).toHaveTextContent('Move to Doing'));
    await userEvent.keyboard('{Enter}');
    expect(cardsOf('Doing')).toEqual(['One', 'Four']);
    expect(mover('One')).toHaveFocus();
    expect(screen.getByRole('status')).toHaveTextContent('One: Doing, 1 of 2');
  });

  it.each([
    ['Move down', 'One', ['Two', 'One', 'Three']],
    ['Move up', 'Three', ['One', 'Three', 'Two']],
  ])('%s swaps with the neighbor', async (action, title, expected) => {
    render(<Example />);
    await userEvent.click(mover(title));
    await userEvent.click(within(card(title)).getByRole('menuitem', { name: action }));
    expect(cardsOf('To do')).toEqual(expected);
    expect(mover(title)).toHaveFocus();
  });

  it('at the ends, the move that makes no sense is unavailable', async () => {
    render(<Example />);
    await userEvent.click(mover('One'));
    const item = (name: string) => within(card('One')).getByRole('menuitem', { name });
    expect(item('Move up')).toHaveAttribute('aria-disabled', 'true');
    expect(item('Move down')).not.toHaveAttribute('aria-disabled');
  });

  it('with KanbanCard, the button appears on hover and on focus', async () => {
    render(
      <Kanban
        variant="plain"
        label="Projects"
        columns={[{ id: 'a', title: 'A', cards: [{ id: 'One' }, { id: 'Two' }] }]}
        onChange={() => {}}
        getCardLabel={({ id }) => id}
        renderCard={({ id }) => (
          <KanbanCard>
            <KanbanCardTitle>{id}</KanbanCardTitle>
            <StepProgress steps={[{ total: 2, done: 1 }]} />
          </KanbanCard>
        )}
        labels={labels}
      />,
    );
    const opacity = () => getComputedStyle(mover('One')).opacity;
    await userEvent.hover(mover('Two'));
    expect(opacity()).toBe('0');
    await userEvent.hover(screen.getByText('One'));
    expect(opacity()).toBe('1');
    await userEvent.hover(mover('Two'));
    mover('One').focus();
    expect(opacity()).toBe('1');

    // The button takes no width: the line goes from one inner edge to the other.
    const track = document.querySelector('.azio-step-progress')!.getBoundingClientRect();
    expect(track.right).toBeGreaterThanOrEqual(mover('One').getBoundingClientRect().right - 10);
  });

  it('what is in the card follows its color', () => {
    render(
      <>
        {(['pink', 'teal'] as const).map((color) => (
          <KanbanCard key={color} color={color}>
            <KanbanCardHeader>{color}</KanbanCardHeader>
            <StepProgress steps={[{ total: 1, done: 1 }]} />
          </KanbanCard>
        ))}
      </>,
    );
    const token = (name: string) => {
      const probe = document.body.appendChild(document.createElement('i'));
      probe.style.color = `var(--azio-color-${name})`;
      const { color } = getComputedStyle(probe);
      probe.remove();
      return color;
    };
    for (const color of ['pink', 'teal']) {
      const header = screen.getByText(color);
      const dot = header.parentElement!.querySelector('.azio-step-progress__dot')!;
      expect(getComputedStyle(header).color).toBe(token(`text-category-${color}`));
      expect(getComputedStyle(dot).backgroundColor).toBe(token(`bg-category-${color}`));
    }
  });

  it('lets the application own the header, the footer and the width of a column', async () => {
    const onAdd = vi.fn();
    render(
      <Kanban
        label="Tasks"
        columns={[{ id: 'a', title: 'To do', cards: [{ id: 'One' }] }]}
        onChange={() => {}}
        getCardLabel={({ id }) => id}
        renderCard={({ id }) => id}
        renderColumnHeader={({ cards }) => <b>{cards.length} of 5</b>}
        renderColumnFooter={({ id }) => (
          <button type="button" onClick={() => onAdd(id)}>
            Add
          </button>
        )}
        labels={labels}
        style={{ '--azio-kanban-column-width': '30rem' } as React.CSSProperties}
      />,
    );
    const region = screen.getByRole('region', { name: 'To do' });
    expect(within(region).getByText('1 of 5')).toBeInTheDocument();
    expect(within(region).queryByRole('heading')).toBeNull();
    expect(region.getBoundingClientRect().width).toBeCloseTo(480, 0);
    await userEvent.click(within(region).getByRole('button', { name: 'Add' }));
    expect(onAdd).toHaveBeenCalledWith('a');
  });

  it('on a narrow screen, only the board scrolls horizontally', async () => {
    await page.viewport(360, 500);
    const { container } = render(<Example />);
    const board = container.querySelector('.azio-kanban')!;
    expect(board.scrollWidth).toBeGreaterThan(board.clientWidth);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await page.viewport(800, 500);
  });
});
