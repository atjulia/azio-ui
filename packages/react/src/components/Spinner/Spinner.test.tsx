import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Spinner } from './Spinner.js';

describe('Spinner', () => {
  it('com label, tem nome acessível', () => {
    render(<Spinner label="Carregando pedidos" />);
    expect(screen.getByRole('img', { name: 'Carregando pedidos' })).toBeInTheDocument();
  });

  it('sem label, é decorativo', () => {
    const { container } = render(<Spinner />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('repassa ref, className e atributos', () => {
    const ref = createRef<SVGSVGElement>();
    render(<Spinner ref={ref} className="meu" data-testid="espera" />);
    expect(ref.current).toBe(screen.getByTestId('espera'));
    expect(ref.current).toHaveClass('azio-spinner', 'meu');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<Spinner label="Carregando" />);
    expect(await axeViolations(container)).toEqual([]);
  });
});
