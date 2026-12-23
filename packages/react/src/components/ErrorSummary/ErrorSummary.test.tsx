import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field } from '../Field/Field.js';
import { Legend } from '../Fieldset/Fieldset.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Radio, RadioGroup } from '../RadioGroup/RadioGroup.js';
import { ErrorSummary } from './ErrorSummary.js';
import type { ErrorSummaryProps } from './ErrorSummary.js';

const ERRORS = [
  { fieldId: 'email', message: 'Informe um e-mail válido.' },
  { fieldId: 'plano', message: 'Escolha um plano.' },
];

function Form(props: Partial<ErrorSummaryProps>) {
  return (
    <>
      <ErrorSummary title="Corrija 2 campos" errors={ERRORS} submitCount={0} {...props} />
      <Field id="email">
        <Label>E-mail</Label>
        <Input />
      </Field>
      <RadioGroup id="plano">
        <Legend>Plano</Legend>
        <Field orientation="horizontal">
          <Radio value="mensal" disabled />
          <Label>Mensal</Label>
        </Field>
        <Field orientation="horizontal">
          <Radio value="anual" />
          <Label>Anual</Label>
        </Field>
      </RadioGroup>
    </>
  );
}

const summary = () => screen.getByRole('group', { name: 'Corrija 2 campos' });

describe('ErrorSummary', () => {
  it('não renderiza nada sem erros', () => {
    const { container } = render(<ErrorSummary title="Corrija" errors={[]} submitCount={1} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('não recebe foco antes do primeiro envio', () => {
    render(<Form />);
    expect(document.body).toHaveFocus();
  });

  it('recebe foco a cada envio com erros, mesmo que sejam os mesmos', () => {
    const { rerender } = render(<Form errors={[]} />);
    rerender(<Form submitCount={1} />);
    expect(summary()).toHaveFocus();

    screen.getByLabelText('E-mail').focus();
    rerender(<Form submitCount={2} />);
    expect(summary()).toHaveFocus();
  });

  it('não tira o foco do campo quando os erros mudam sem envio', () => {
    const { rerender } = render(<Form errors={[]} submitCount={1} />);
    screen.getByLabelText('E-mail').focus();
    rerender(<Form submitCount={1} />);
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
  });

  it('leva ao campo sem mudar a URL', async () => {
    render(<Form />);
    await userEvent.click(screen.getByRole('link', { name: 'Informe um e-mail válido.' }));
    expect(screen.getByLabelText('E-mail')).toHaveFocus();
    expect(location.hash).toBe('');
  });

  it('em um grupo, leva ao primeiro controle habilitado', async () => {
    render(<Form />);
    await userEvent.click(screen.getByRole('link', { name: 'Escolha um plano.' }));
    expect(screen.getByLabelText('Anual')).toHaveFocus();
  });

  it('repassa ref, className e atributos', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Form ref={ref} className="meu" data-testid="resumo" />);
    expect(ref.current).toBe(screen.getByTestId('resumo'));
    expect(ref.current).toHaveClass('azio-error-summary', 'meu');
  });

  it('não tem violações de acessibilidade', async () => {
    const { container } = render(<Form />);
    expect(await axeViolations(container)).toEqual([]);
  });

  it('leva a um controle sem rótulo associado', async () => {
    render(
      <>
        <ErrorSummary
          title="Corrija"
          errors={[{ fieldId: 'busca', message: 'Informe a busca.' }]}
          submitCount={0}
        />
        <input id="busca" aria-label="Busca" />
      </>,
    );
    await userEvent.click(screen.getByRole('link'));
    expect(screen.getByLabelText('Busca')).toHaveFocus();
  });

  it('se o campo não existe, o link continua sendo um link comum', () => {
    render(
      <ErrorSummary
        title="Corrija"
        errors={[{ fieldId: 'sumiu', message: 'Informe.' }]}
        submitCount={0}
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '#sumiu');
    // `fireEvent` devolve `false` quando alguém chama `preventDefault`.
    expect(fireEvent.click(link)).toBe(true);
  });
});
