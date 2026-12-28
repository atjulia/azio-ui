import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { KanbanCard, KanbanCardHeader, KanbanCardRow, KanbanCardTitle } from './KanbanCard.js';

describe('KanbanCard', () => {
  it('compõe as peças com qualquer conteúdo, na ordem dada', async () => {
    const { container } = render(
      <KanbanCard color="cyan">
        <KanbanCardTitle>
          <a href="/viagem">Viagem</a>
        </KanbanCardTitle>
        <KanbanCardHeader>Lazer</KanbanCardHeader>
        <KanbanCardRow end={<button type="button">Abrir</button>}>
          <svg role="img" aria-label="Em andamento" />
          Renovar o passaporte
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
    expect(screen.getByRole('link', { name: 'Viagem' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Abrir' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });

  it('a linha sem `end` não cria um espaço vazio', () => {
    render(<KanbanCardRow data-testid="linha">Ana</KanbanCardRow>);
    expect(screen.getByTestId('linha').children).toHaveLength(1);
    expect(screen.getByTestId('linha')).toHaveAttribute('data-variant', 'default');
  });

  it.each([
    ['KanbanCard', KanbanCard, 'azio-kanban-card'],
    ['KanbanCardHeader', KanbanCardHeader, 'azio-kanban-card-header'],
    ['KanbanCardTitle', KanbanCardTitle, 'azio-kanban-card-title'],
    ['KanbanCardRow', KanbanCardRow, 'azio-kanban-card-row'],
  ] as const)('%s repassa ref, className e atributos', (_name, Part, className) => {
    let node: HTMLElement | null = null;
    render(
      <Part
        ref={(element: HTMLElement | null) => {
          node = element;
        }}
        className="minha"
        data-testid="peca"
      >
        Texto
      </Part>,
    );
    expect(screen.getByTestId('peca')).toBe(node);
    expect(node).toHaveClass(className, 'minha');
  });
});
