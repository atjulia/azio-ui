import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Badge } from './Badge.js';

describe('Badge', () => {
  it('é neutro por padrão', () => {
    render(<Badge>Rascunho</Badge>);
    expect(screen.getByText('Rascunho')).toHaveAttribute('data-variant', 'neutral');
  });

  it('repassa variante, ref, className e atributos', () => {
    const ref = createRef<HTMLSpanElement>();
    render(
      <Badge ref={ref} variant="danger" className="meu" title="Venceu ontem">
        Vencido
      </Badge>,
    );
    expect(ref.current).toBe(screen.getByText('Vencido'));
    expect(ref.current).toHaveClass('azio-badge', 'meu');
    expect(ref.current).toHaveAttribute('data-variant', 'danger');
    expect(ref.current).toHaveAttribute('title', 'Venceu ontem');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<Badge variant="success">Pago</Badge>);
    expect(await axeViolations(container)).toEqual([]);
  });
});
