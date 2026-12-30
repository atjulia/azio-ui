import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { NumberInput } from './NumberInput.js';

const meta = {
  title: 'Components/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { locale: 'pt-BR', onValueChange: fn() },
  argTypes: {
    value: { control: false },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '20rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof NumberInput>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Só entram números. Ao sair do campo, ele organiza o que foi digitado: `1234,5` vira `1.234,50`. O valor é
 * sempre um número, ou `null` quando não há um. O símbolo vem da moeda e do idioma.
 */
export const Default: Story = {
  args: { currency: 'BRL', defaultValue: 1234.5 },
  render: (args) => (
    <Field>
      <Label>Preço</Label>
      <NumberInput {...args} />
    </Field>
  ),
};

/** Sem `currency`, só números inteiros. `decimals` diz quantas casas o campo aceita. */
export const Quantity: Story = {
  args: { defaultValue: 12 },
  render: (args) => (
    <Field>
      <Label>Quantidade</Label>
      <NumberInput {...args} />
    </Field>
  ),
};

/** `unit` aceita as unidades que o navegador conhece, como `percent`, `kilogram`, `day` ou `kilometer`. */
export const Units: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <Field>
        <Label>Desconto</Label>
        <NumberInput {...args} unit="percent" decimals={1} max={100} defaultValue={12.5} />
      </Field>
      <Field>
        <Label>Peso</Label>
        <NumberInput {...args} unit="kilogram" decimals={3} defaultValue={0.75} />
      </Field>
      <Field>
        <Label>Prazo</Label>
        <NumberInput {...args} unit="day" defaultValue={30} />
      </Field>
    </div>
  ),
};

/**
 * O navegador não envia o que não é um número nem o que passa de `min` e `max`. As mensagens são as mesmas
 * dos outros campos. Experimente `1,2,3` e `9000`.
 */
export const InForm: Story = {
  args: { currency: 'BRL', min: 1, max: 5000 },
  render: (args) => (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field required style={{ inlineSize: '100%' }}>
        <Label>Limite por compra</Label>
        <NumberInput {...args} name="limite" />
        <FieldDescription>Vale para cada cartão.</FieldDescription>
        <FieldError when="missing">Digite o limite.</FieldError>
        <FieldError when="invalid">Digite um valor entre R$ 1,00 e R$ 5.000,00.</FieldError>
      </Field>
      <Button type="submit">Salvar limite</Button>
    </form>
  ),
};

/** Com um `min` negativo, o campo aceita o sinal, e o celular abre o teclado completo. */
export const Negative: Story = {
  args: { currency: 'BRL', min: -10000, defaultValue: -250 },
  render: (args) => (
    <Field>
      <Label>Saldo inicial</Label>
      <NumberInput {...args} />
    </Field>
  ),
};

/** Os separadores, as casas e o lado do símbolo vêm do idioma e da moeda. */
export const Languages: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      {[
        ['pt-BR', 'USD', 'Dólar, em português'],
        ['en-US', 'USD', 'Dólar, em inglês'],
        ['de-DE', 'EUR', 'Euro, em alemão'],
        ['ja-JP', 'JPY', 'Iene, em japonês'],
      ].map(([locale, currency, label]) => (
        <Field key={label}>
          <Label>{label}</Label>
          <NumberInput {...args} locale={locale!} currency={currency!} defaultValue={12345} />
        </Field>
      ))}
    </div>
  ),
};

/** Os mesmos tamanhos do `Input`. */
export const Sizes: Story = {
  args: { currency: 'BRL', defaultValue: 10 },
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      <NumberInput {...args} size="sm" aria-label="Pequeno" />
      <NumberInput {...args} size="md" aria-label="Médio" />
      <NumberInput {...args} size="lg" aria-label="Grande" />
      <NumberInput {...args} disabled aria-label="Desabilitado" />
    </div>
  ),
};

/**
 * Um código não é um número: CPF, CEP, telefone ou cartão podem começar com zero e não têm milhar. Use um
 * `Input` com o teclado numérico.
 */
export const WhenNotToUse: Story = {
  render: () => (
    <Field>
      <Label>CEP</Label>
      <Input inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" />
    </Field>
  ),
};
