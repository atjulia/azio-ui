import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axeViolations } from '../../../test/axe.js';
import { Field, FieldDescription, FieldError } from '../Field/index.js';
import { Legend } from '../Fieldset/index.js';
import { Label } from '../Label/index.js';
import { Radio, RadioGroup } from './RadioGroup.js';
import type { RadioGroupProps } from './RadioGroup.js';

function Plans(props: RadioGroupProps) {
  return (
    <RadioGroup {...props}>
      <Legend>Plano</Legend>
      <Field orientation="horizontal">
        <Radio value="mensal" />
        <Label>Mensal</Label>
      </Field>
      <Field orientation="horizontal">
        <Radio value="anual" />
        <Label>Anual</Label>
        <FieldDescription>Dois meses grátis.</FieldDescription>
      </Field>
      <FieldError>Escolha um plano.</FieldError>
    </RadioGroup>
  );
}

const radio = (name: string) => screen.getByRole('radio', { name });

describe('RadioGroup', () => {
  it('é um radiogroup nomeado pelo Legend, sem o "*" no nome', () => {
    render(<Plans required />);
    const group = screen.getByRole('radiogroup', { name: 'Plano' });
    expect(group).toHaveAttribute('aria-required', 'true');
    expect(radio('Mensal')).toBeRequired();
  });

  it('não controlado: parte do defaultValue e avisa a mudança', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans defaultValue="mensal" onValueChange={onValueChange} />);
    expect(radio('Mensal')).toBeChecked();

    await user.click(screen.getByText('Anual'));

    expect(radio('Anual')).toBeChecked();
    expect(radio('Mensal')).not.toBeChecked();
    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('anual');
  });

  it('controlado: a seleção só muda se o valor mudar', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Plans value="mensal" onValueChange={onValueChange} />);
    await user.click(radio('Anual'));
    expect(onValueChange).toHaveBeenCalledWith('anual');
    expect(radio('Mensal')).toBeChecked();
  });

  it('controlado: null é nenhuma opção selecionada', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<string | null>(null);
      return <Plans value={value} onValueChange={setValue} />;
    }
    render(<Controlled />);
    expect(radio('Mensal')).not.toBeChecked();
    expect(radio('Anual')).not.toBeChecked();
    await user.click(radio('Anual'));
    expect(radio('Anual')).toBeChecked();
  });

  it('teclado: Tab entra na opção marcada e as setas mudam a seleção', async () => {
    const user = userEvent.setup();
    render(<Plans defaultValue="mensal" />);
    await user.tab();
    expect(radio('Mensal')).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(radio('Anual')).toHaveFocus();
    expect(radio('Anual')).toBeChecked();
  });

  it('dois grupos sem name não interferem entre si', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Plans defaultValue="mensal" />
        <Plans />
      </>,
    );
    await user.click(screen.getAllByRole('radio', { name: 'Anual' })[1]!);
    expect(screen.getAllByRole('radio', { name: 'Mensal' })[0]).toBeChecked();
  });

  it('participa do envio e do reset do formulário', async () => {
    const user = userEvent.setup();
    render(
      <form data-testid="form">
        <Plans name="plano" defaultValue="mensal" />
      </form>,
    );
    const form = screen.getByTestId<HTMLFormElement>('form');
    await user.click(radio('Anual'));
    expect(new FormData(form).get('plano')).toBe('anual');
    form.reset();
    expect(new FormData(form).get('plano')).toBe('mensal');
  });

  it('inválido: o grupo recebe aria-invalid e o erro; os radios, não', () => {
    render(<Plans invalid />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-invalid', 'true');
    expect(group).toHaveAccessibleDescription('Escolha um plano.');
    expect(radio('Mensal')).not.toHaveAttribute('aria-invalid');
    expect(radio('Anual')).toHaveAccessibleDescription('Dois meses grátis.');
  });

  it('disabled desabilita todas as opções', () => {
    render(<Plans disabled />);
    expect(radio('Mensal')).toBeDisabled();
    expect(radio('Anual')).toBeDisabled();
  });

  it('Radio fora de um RadioGroup falha com mensagem clara', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Radio value="a" />)).toThrow(/dentro de um RadioGroup/);
    consoleError.mockRestore();
  });

  it.each([{}, { invalid: true, required: true }, { disabled: true }])(
    'não tem violações de acessibilidade: %o',
    async (props) => {
      const { container } = render(<Plans {...props} />);
      expect(await axeViolations(container)).toEqual([]);
    },
  );
});
