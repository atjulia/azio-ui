import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Input } from './Input.js';

describe('Input', () => {
  it('renderiza um campo de texto com type="text" e tamanho md por padrão', () => {
    render(<Input aria-label="Nome" />);
    const input = screen.getByRole('textbox', { name: 'Nome' });
    expect(input).toHaveAttribute('type', 'text');
    expect(input).toHaveAttribute('data-size', 'md');
  });

  it('aceita digitação e dispara onChange (não controlado)', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Input aria-label="Nome" onChange={onChange} />);

    await user.type(screen.getByRole('textbox'), 'Ana');

    expect(screen.getByRole('textbox')).toHaveValue('Ana');
    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it('funciona controlado', () => {
    render(<Input aria-label="Nome" value="Fixo" onChange={() => {}} />);
    expect(screen.getByRole('textbox')).toHaveValue('Fixo');
  });

  it('invalid fora de um Field marca aria-invalid', () => {
    render(<Input aria-label="Nome" invalid />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true');
  });

  it('não emite aria-invalid="false"', () => {
    render(<Input aria-label="Nome" invalid={false} />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('respeita aria-invalid passado diretamente', () => {
    render(<Input aria-label="Nome" aria-invalid="grammar" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'grammar');
  });

  it('desabilitado não recebe foco nem digitação', async () => {
    const user = userEvent.setup();
    render(<Input aria-label="Nome" disabled />);
    const input = screen.getByRole('textbox');

    await user.type(input, 'Ana');

    expect(input).toBeDisabled();
    expect(input).toHaveValue('');
  });

  it('repassa a ref e combina className', () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input aria-label="Nome" ref={ref} className="custom" />);
    expect(ref.current).toBe(screen.getByRole('textbox'));
    expect(ref.current).toHaveClass('azio-input', 'custom');
  });

  it('não tem violações de acessibilidade com nome acessível', async () => {
    const { container } = render(<Input aria-label="Nome" />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('sem nome acessível, o axe acusa — Input sozinho precisa de rótulo', async () => {
    const { container } = render(<Input />);
    const violations = await axeViolations(container);
    expect(violations.map((violation) => violation.id)).toContain('label');
  });
});
