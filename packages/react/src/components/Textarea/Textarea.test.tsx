import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Textarea } from './Textarea.js';

describe('Textarea', () => {
  it('aceita várias linhas e usa rows=3 por padrão', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Mensagem" />);
    const textarea = screen.getByRole('textbox', { name: 'Mensagem' });
    await user.type(textarea, 'linha 1{Enter}linha 2');
    expect(textarea).toHaveValue('linha 1\nlinha 2');
    expect(textarea).toHaveAttribute('rows', '3');
  });

  it('recebe do Field as mesmas ligações que o Input', () => {
    render(
      <Field invalid required>
        <Label>Mensagem</Label>
        <Textarea />
        <FieldDescription>Até 500 caracteres.</FieldDescription>
        <FieldError>Escreva uma mensagem.</FieldError>
      </Field>,
    );
    const textarea = screen.getByRole('textbox', { name: 'Mensagem' });
    expect(textarea).toBeRequired();
    expect(textarea).toHaveAttribute('aria-invalid', 'true');
    expect(textarea).toHaveAccessibleDescription('Até 500 caracteres. Escreva uma mensagem.');
  });

  it('desabilitado, não recebe foco', async () => {
    const user = userEvent.setup();
    render(<Textarea aria-label="Mensagem" disabled />);
    await user.tab();
    expect(screen.getByRole('textbox')).not.toHaveFocus();
  });

  it('repassa a ref, combina className e não tem violações de acessibilidade', async () => {
    const ref = createRef<HTMLTextAreaElement>();
    const { container } = render(<Textarea aria-label="Mensagem" ref={ref} className="custom" />);
    expect(ref.current).toHaveClass('azio-textarea', 'custom');
    expect(await axeViolations(container)).toEqual([]);
  });
});
