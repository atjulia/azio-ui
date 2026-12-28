import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { KanbanCard, KanbanCardHeader, KanbanCardRow, KanbanCardTitle } from './KanbanCard.js';

describe('KanbanCard', () => {
  it('composes the parts with any content, in the given order', async () => {
    const { container } = render(
      <KanbanCard color="cyan">
        <KanbanCardTitle>
          <a href="/trip">Trip</a>
        </KanbanCardTitle>
        <KanbanCardHeader>Leisure</KanbanCardHeader>
        <KanbanCardRow end={<button type="button">Open</button>}>
          <svg role="img" aria-label="In progress" />
          Renew the passport
        </KanbanCardRow>
        <hr />
      </KanbanCard>,
    );
    const card = container.firstElementChild!;
    expect(card).toHaveAttribute('data-color', 'cyan');
    expect(Array.from(card.children).map(({ tagName }) => tagName)).toEqual([
      'P',
      'DIV',
      'DIV',
      'HR',
    ]);
    expect(screen.getByRole('link', { name: 'Trip' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('a row without `end` does not create an empty space', () => {
    render(<KanbanCardRow data-testid="row">Ana</KanbanCardRow>);
    expect(screen.getByTestId('row').children).toHaveLength(1);
    expect(screen.getByTestId('row')).toHaveAttribute('data-variant', 'default');
  });

  it.each([
    ['KanbanCard', KanbanCard, 'azio-kanban-card'],
    ['KanbanCardHeader', KanbanCardHeader, 'azio-kanban-card-header'],
    ['KanbanCardTitle', KanbanCardTitle, 'azio-kanban-card-title'],
    ['KanbanCardRow', KanbanCardRow, 'azio-kanban-card-row'],
  ] as const)('%s passes on ref, className and attributes', (_name, Part, className) => {
    let node: HTMLElement | null = null;
    render(
      <Part
        ref={(element: HTMLElement | null) => {
          node = element;
        }}
        className="custom"
        data-testid="part"
      >
        Text
      </Part>,
    );
    expect(screen.getByTestId('part')).toBe(node);
    expect(node).toHaveClass(className, 'custom');
  });
});
