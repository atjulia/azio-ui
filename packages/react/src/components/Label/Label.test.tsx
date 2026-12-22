import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Label } from './Label.js';

describe('Label', () => {
  it('fora de um Field, associa via htmlFor', () => {
    render(
      <>
        <Label htmlFor="nome">Nome</Label>
        <input id="nome" />
      </>,
    );
    expect(screen.getByLabelText('Nome')).toHaveAttribute('id', 'nome');
  });

  it('fora de um Field, não mostra indicador de obrigatório', () => {
    render(<Label htmlFor="nome">Nome</Label>);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });

  it('combina className e repassa props', () => {
    render(
      <Label htmlFor="nome" className="custom" data-testid="label">
        Nome
      </Label>,
    );
    expect(screen.getByTestId('label')).toHaveClass('azio-label', 'custom');
  });
});
