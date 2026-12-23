import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Field, FieldDescription, FieldError } from './Field.js';
import type { FieldProps } from './Field.js';

function EmailField(props: FieldProps & { description?: boolean; error?: string }) {
  const { description = true, error = 'Informe um e-mail válido.', ...fieldProps } = props;
  return (
    <Field {...fieldProps}>
      <Label>E-mail</Label>
      <Input type="email" />
      {description && <FieldDescription>Usado para recuperar a senha.</FieldDescription>}
      <FieldError>{error}</FieldError>
    </Field>
  );
}

describe('Field', () => {
  it('associa o Label ao controle sem ids manuais', () => {
    render(<EmailField />);
    expect(screen.getByLabelText('E-mail')).toBe(screen.getByRole('textbox'));
  });

  it('usa o id passado ao Field como id do controle', () => {
    render(<EmailField id="email" />);
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'email');
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('id', 'email');
  });

  it('gera ids únicos para campos diferentes', () => {
    render(
      <>
        <EmailField />
        <EmailField />
      </>,
    );
    const [first, second] = screen.getAllByRole('textbox');
    expect(first?.id).toBeTruthy();
    expect(first?.id).not.toBe(second?.id);
  });

  it('liga a descrição ao controle via aria-describedby', () => {
    render(<EmailField />);
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'Usado para recuperar a senha.',
    );
  });

  it('não referencia descrição ausente em aria-describedby', () => {
    render(<EmailField description={false} />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('atualiza aria-describedby quando a descrição sai da árvore', () => {
    const { rerender } = render(<EmailField />);
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-describedby');
    rerender(<EmailField description={false} />);
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-describedby');
  });

  it('não mostra o FieldError enquanto o campo é válido', () => {
    render(<EmailField />);
    expect(screen.queryByText('Informe um e-mail válido.')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox')).not.toHaveAttribute('aria-invalid');
  });

  it('quando inválido, marca aria-invalid e inclui o erro na descrição acessível', () => {
    render(<EmailField invalid />);
    const input = screen.getByRole('textbox');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      'Usado para recuperar a senha. Informe um e-mail válido.',
    );
  });

  it('obrigatório: o controle recebe required e o "*" não entra no nome acessível', () => {
    render(<EmailField required />);
    const input = screen.getByRole('textbox', { name: 'E-mail' });
    expect(input).toBeRequired();
    expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  });

  it('desabilitado: propaga para o controle', () => {
    render(<EmailField disabled />);
    expect(screen.getByRole('textbox')).toBeDisabled();
  });

  it('props explícitas do Input têm precedência sobre o Field', () => {
    render(
      <Field disabled>
        <Label>Nome</Label>
        <Input disabled={false} />
      </Field>,
    );
    expect(screen.getByRole('textbox')).toBeEnabled();
  });

  it('combina o aria-describedby do consumidor com o do Field', () => {
    render(
      <>
        <p id="extra">Dica externa.</p>
        <Field>
          <Label>Nome</Label>
          <Input aria-describedby="extra" />
          <FieldDescription>Como no documento.</FieldDescription>
        </Field>
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'Dica externa. Como no documento.',
    );
  });

  it('fluxo de validação: o erro aparece e some conforme o estado', async () => {
    const user = userEvent.setup();

    function Form() {
      const [value, setValue] = useState('');
      const invalid = value.length > 0 && !value.includes('@');
      return (
        <Field invalid={invalid}>
          <Label>E-mail</Label>
          <Input value={value} onChange={(event) => setValue(event.target.value)} />
          <FieldError>Informe um e-mail válido.</FieldError>
        </Field>
      );
    }

    render(<Form />);
    const input = screen.getByRole('textbox');

    await user.type(input, 'ana');
    expect(input).toHaveAccessibleDescription('Informe um e-mail válido.');

    await user.type(input, '@exemplo.com');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it.each([
    ['válido', {}],
    ['inválido', { invalid: true }],
    ['obrigatório', { required: true }],
    ['desabilitado', { disabled: true }],
  ])('campo %s não tem violações de acessibilidade', async (_, props) => {
    const { container } = render(<EmailField {...props} />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('descrição e erro funcionam fora de um Field, com o próprio id', () => {
    render(
      <>
        <input aria-label="Nome" aria-describedby="ajuda erro" />
        <FieldDescription id="ajuda">Como no documento.</FieldDescription>
        <FieldError id="erro">Informe o nome.</FieldError>
      </>,
    );
    expect(screen.getByRole('textbox')).toHaveAccessibleDescription(
      'Como no documento. Informe o nome.',
    );
  });
});
