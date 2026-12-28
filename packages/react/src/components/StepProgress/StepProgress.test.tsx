import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { StepProgress } from './StepProgress.js';

const dots = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('.azio-step-progress__dot')).map(
    (dot) => dot.dataset['state'],
  );

describe('StepProgress', () => {
  it('um ponto por etapa e um para o fim, conforme o andamento', () => {
    const { container } = render(
      <StepProgress
        steps={[
          { total: 3, done: 3 },
          { total: 5, done: 0, active: true },
          { total: 4, done: 1 },
          { total: 2, done: 0 },
        ]}
      />,
    );
    expect(dots(container)).toEqual(['done', 'active', 'active', undefined, undefined]);
  });

  it('tudo pronto, mesmo com valor acima do total', () => {
    const { container } = render(<StepProgress steps={[{ total: 2, done: 5 }]} />);
    expect(dots(container)).toEqual(['done', 'done']);
  });

  it.each([{ steps: [] }, { steps: [{ total: 0, done: 0 }] }])(
    'sem etapas ou com etapa vazia, nada aparece como pronto',
    ({ steps }) => {
      const { container } = render(<StepProgress steps={steps} />);
      expect(container.querySelector('[data-state]')).toBeNull();
    },
  );

  it('com label, é uma imagem com nome; sem ele, o leitor de tela ignora', async () => {
    const steps = [{ total: 2, done: 1 }];
    const { container, rerender } = render(<StepProgress steps={steps} label="1 de 2 tarefas" />);
    expect(screen.getByRole('img', { name: '1 de 2 tarefas' })).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    rerender(<StepProgress steps={steps} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('repassa className e atributos', () => {
    render(<StepProgress steps={[]} className="minha" data-testid="linha" color="teal" />);
    expect(screen.getByTestId('linha')).toHaveClass('azio-step-progress', 'minha');
    expect(screen.getByTestId('linha')).toHaveAttribute('data-color', 'teal');
  });
});
