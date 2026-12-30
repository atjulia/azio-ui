import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { DatePicker } from './DatePicker.js';

const meta = {
  title: 'Components/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  args: {
    locale: 'pt-BR',
    openLabel: 'Escolher uma data',
    previousLabel: 'Mês anterior',
    nextLabel: 'Próximo mês',
    onValueChange: fn(),
  },
  argTypes: {
    value: { control: false },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    firstDayOfWeek: { control: 'inline-radio', options: [0, 1, 6] },
  },
  decorators: [
    (Story) => (
      <div style={{ inlineSize: '20rem', maxInlineSize: '100%' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DatePicker>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * A data pode ser digitada ou escolhida no calendário. Ao digitar, valem `29/12/2026`, `29-12-2026` e
 * `29122026`. O valor é sempre um texto `AAAA-MM-DD`, sem hora nem fuso, então o dia não muda sozinho.
 */
export const Default: Story = {
  args: { defaultValue: '2026-12-23' },
  render: (args) => (
    <Field>
      <Label>Data de entrega</Label>
      <DatePicker {...args} />
      <FieldDescription>Dia, mês e ano, como 29/12/2026.</FieldDescription>
    </Field>
  ),
};

const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

/** Os dias fora do período ou recusados não podem ser escolhidos no calendário. */
export const UnavailableDays: Story = {
  args: {
    defaultValue: '2026-12-23',
    min: '2026-12-08',
    max: '2027-02-26',
    isDateDisabled: isWeekend,
  },
  render: Default.render!,
};

const MIN = '2026-12-08';

/** `null`: o que foi digitado não é uma data. */
function getError(date: string | null) {
  if (date === '') return 'Informe a data de entrega.';
  if (date === null) return 'Esta data não existe. Use dia, mês e ano, como 29/12/2026.';
  if (date < MIN) return 'A entrega é possível a partir de 08/12/2026.';
  return undefined;
}

/**
 * O que a pessoa digita não é corrigido nem bloqueado: a aplicação confere e explica. Experimente enviar
 * vazio, com `31/02/2026` e com `01/12/2026`.
 */
export const Validation: Story = {
  render: function Render(args) {
    const [date, setDate] = useState<string | null>('');
    const [error, setError] = useState<string>();
    return (
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setError(getError(date));
        }}
        style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
      >
        <Field required invalid={!!error} style={{ inlineSize: '100%' }}>
          <Label>Data de entrega</Label>
          <DatePicker {...args} value={date} onValueChange={setDate} min={MIN} />
          <FieldDescription>Dia, mês e ano, como 29/12/2026.</FieldDescription>
          <FieldError>{error}</FieldError>
        </Field>
        <Button type="submit">Agendar entrega</Button>
      </form>
    );
  },
};

/**
 * Quando não usar: para uma data que a pessoa sabe de cor, como a de nascimento, o calendário não ajuda, e
 * um campo de texto basta. Se o formato do navegador não for um problema, `Input type="date"` abre o seletor
 * do sistema no celular.
 */
export const WhenNotToUse: Story = {
  render: () => (
    <Field>
      <Label>Data de nascimento</Label>
      <Input inputMode="numeric" autoComplete="bday" />
      <FieldDescription>Dia, mês e ano, como 15/04/1990.</FieldDescription>
    </Field>
  ),
};
