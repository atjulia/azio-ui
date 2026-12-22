import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import type { FieldProps } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Switch } from './Switch.js';

function DarkMode(props: FieldProps) {
  return (
    <Field orientation="horizontal" {...props}>
      <Switch />
      <Label>Modo escuro</Label>
      <FieldDescription>Vale para todos os dispositivos.</FieldDescription>
      <FieldError>Não foi possível salvar.</FieldError>
    </Field>
  );
}

describe('Switch', () => {
  it('é exposto como switch, com nome e descrição do Field', () => {
    render(<DarkMode />);
    const control = screen.getByRole('switch', { name: 'Modo escuro' });
    expect(control).not.toBeChecked();
    expect(control).toHaveAccessibleDescription('Vale para todos os dispositivos.');
  });

  it('alterna por clique no rótulo e pela tecla Espaço', async () => {
    const user = userEvent.setup();
    render(<DarkMode />);
    const control = screen.getByRole('switch');

    await user.click(screen.getByText('Modo escuro'));
    expect(control).toBeChecked();

    control.focus();
    await user.keyboard(' ');
    expect(control).not.toBeChecked();
  });

  it('controlado: só muda se checked mudar', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Modo escuro" checked={false} onChange={onChange} />);
    await user.click(screen.getByRole('switch'));
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('inválido: recebe aria-invalid e o erro do Field', () => {
    render(<DarkMode invalid />);
    const control = screen.getByRole('switch');
    expect(control).toHaveAttribute('aria-invalid', 'true');
    expect(control).toHaveAccessibleDescription(
      'Vale para todos os dispositivos. Não foi possível salvar.',
    );
  });

  it('desabilitado, não alterna', async () => {
    const user = userEvent.setup();
    render(<DarkMode disabled />);
    await user.click(screen.getByText('Modo escuro'));
    expect(screen.getByRole('switch')).toBeDisabled();
    expect(screen.getByRole('switch')).not.toBeChecked();
  });

  it('repassa a ref e combina className', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Switch aria-label="Modo escuro" ref={ref} className="custom" />);
    expect(ref.current).toBe(screen.getByRole('switch'));
    expect(ref.current).toHaveClass('azio-switch', 'custom');
  });

  it.each([{}, { invalid: true }, { disabled: true }])(
    'não tem violações de acessibilidade: %o',
    async (props) => {
      const { container } = render(<DarkMode {...props} />);
      expect(await axeViolations(container)).toEqual([]);
    },
  );
});
