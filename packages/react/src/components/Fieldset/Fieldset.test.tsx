import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Checkbox } from '../Checkbox/index.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/index.js';
import { Fieldset, Legend } from './Fieldset.js';
import type { FieldsetProps } from './Fieldset.js';

function Notifications(props: FieldsetProps) {
  return (
    <Fieldset {...props}>
      <Legend>Notificações</Legend>
      <Field orientation="horizontal">
        <Checkbox />
        <Label>E-mail</Label>
        <FieldDescription>Um resumo por dia.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Checkbox />
        <Label>SMS</Label>
      </Field>
      <FieldDescription>Você pode mudar depois.</FieldDescription>
      <FieldError>Escolha ao menos uma.</FieldError>
    </Fieldset>
  );
}

describe('Fieldset', () => {
  it('nomeia o grupo pelo Legend', () => {
    render(<Notifications />);
    expect(screen.getByRole('group', { name: 'Notificações' })).toBeInTheDocument();
  });

  it('separa a descrição do grupo da descrição de cada controle', () => {
    render(<Notifications invalid />);
    expect(screen.getByRole('group')).toHaveAccessibleDescription(
      'Você pode mudar depois. Escolha ao menos uma.',
    );
    expect(screen.getByRole('checkbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Um resumo por dia.',
    );
    expect(screen.getByRole('checkbox', { name: 'SMS' })).not.toHaveAttribute('aria-describedby');
  });

  it('só mostra o erro do grupo quando inválido', () => {
    render(<Notifications />);
    expect(screen.queryByText('Escolha ao menos uma.')).not.toBeInTheDocument();
  });

  it('disabled desabilita os controles e marca os rótulos', () => {
    render(<Notifications disabled />);
    for (const checkbox of screen.getAllByRole('checkbox')) expect(checkbox).toBeDisabled();
    expect(screen.getByText('E-mail')).toHaveAttribute('data-disabled');
  });

  it('controles soltos no grupo não herdam o id nem a descrição do grupo', () => {
    render(
      <Fieldset id="grupo">
        <Legend>Notificações</Legend>
        <Checkbox aria-label="E-mail" />
        <FieldDescription>Você pode mudar depois.</FieldDescription>
      </Fieldset>,
    );
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('id');
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby');
  });

  it.each([{}, { invalid: true }, { disabled: true }])(
    'não tem violações de acessibilidade: %o',
    async (props) => {
      const { container } = render(<Notifications {...props} />);
      expect(await axeViolations(container)).toEqual([]);
    },
  );
});
