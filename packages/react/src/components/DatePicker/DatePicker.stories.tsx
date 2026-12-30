import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Field, FieldError } from '../Field/Field.js';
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
    invalidMessage: 'Digite uma data válida.',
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
 * A data pode ser digitada ou escolhida no calendário. Ao digitar, só entram números, e as barras aparecem
 * sozinhas. Experimente `40000000` e saia do campo. O valor é sempre um texto `AAAA-MM-DD`, sem hora nem
 * fuso, então o dia não muda sozinho.
 */
export const Default: Story = {
  render: (args) => (
    <Field>
      <Label>Data de entrega</Label>
      <DatePicker {...args} />
    </Field>
  ),
};

/** Texto de ajuda embaixo do campo, quando ele acrescenta algo que o rótulo e o formato não dizem. */
export const Description: Story = {
  args: { description: 'Entregamos em até dois dias úteis depois dela.' },
  render: Default.render!,
};

const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

/**
 * Dias fora do período ou recusados não podem ser escolhidos no calendário. Se forem digitados, aparece a
 * `unavailableMessage`, que diz quais valem. Experimente `25122027`.
 */
export const UnavailableDays: Story = {
  args: {
    defaultValue: '2026-12-23',
    min: '2026-12-08',
    max: '2027-02-26',
    isDateDisabled: isWeekend,
    unavailableMessage: 'Escolha um dia útil entre 08/12/2026 e 26/02/2027.',
  },
  render: Default.render!,
};

/**
 * Em um formulário, o navegador não envia uma data inválida nem um campo obrigatório vazio. A mensagem do
 * vazio é um `FieldError` com `when="missing"`. Com `noValidate`, use `form.checkValidity()` antes de enviar.
 */
export const InForm: Story = {
  args: { min: '2026-12-08', unavailableMessage: 'A entrega é possível a partir de 08/12/2026.' },
  render: (args) => (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field required style={{ inlineSize: '100%' }}>
        <Label>Data de entrega</Label>
        <DatePicker {...args} name="delivery" />
        <FieldError when="missing">Digite ou escolha a data de entrega.</FieldError>
      </Field>
      <Button type="submit">Agendar entrega</Button>
    </form>
  ),
};

/** O formato do placeholder e a ordem da digitação vêm do idioma. `placeholder` troca o texto. */
export const Languages: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      {['pt-BR', 'en-US', 'de-DE', 'sv-SE'].map((locale) => (
        <DatePicker {...args} key={locale} locale={locale} aria-label={`Data em ${locale}`} />
      ))}
    </div>
  ),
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
      <Input inputMode="numeric" autoComplete="bday" placeholder="dd/mm/aaaa" />
    </Field>
  ),
};
