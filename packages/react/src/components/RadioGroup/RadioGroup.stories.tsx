import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Legend } from '../Fieldset/Fieldset.js';
import { Label } from '../Label/Label.js';
import { Radio, RadioGroup } from './RadioGroup.js';

const meta = {
  title: 'Components/RadioGroup',
  component: RadioGroup,
  subcomponents: { Radio },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { onValueChange: fn() },
  render: (args) => (
    <RadioGroup {...args}>
      <Legend>Plano</Legend>
      <Field orientation="horizontal">
        <Radio value="mensal" />
        <Label>Mensal</Label>
        <FieldDescription>Cancele quando quiser.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Radio value="anual" />
        <Label>Anual</Label>
        <FieldDescription>Dois meses grátis.</FieldDescription>
      </Field>
      <FieldError>Escolha um plano para continuar.</FieldError>
    </RadioGroup>
  ),
} satisfies Meta<typeof RadioGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { defaultValue: 'mensal' } };
export const Invalid: Story = { args: { invalid: true, required: true } };
export const Disabled: Story = { args: { disabled: true, defaultValue: 'anual' } };

/** Opções com descrição: o cartão inteiro é clicável. */
export const Cards: Story = { args: { variant: 'card', defaultValue: 'mensal' } };

const options = (names: string[]) =>
  names.map((name) => (
    <Field key={name}>
      <Radio value={name} />
      <Label>{name}</Label>
    </Field>
  ));

/** Opções curtas, que passam para a linha de baixo quando não cabem. */
export const Chips: Story = {
  args: { variant: 'chip', defaultValue: 'Estudos' },
  render: (args) => (
    <RadioGroup {...args}>
      <Legend>Assunto</Legend>
      {options(['Saúde', 'Estudos', 'Viagem', 'Finanças', 'Projeto pessoal'])}
    </RadioGroup>
  ),
};

/** De 2 a 4 opções curtas. Sem `Legend`, passe `aria-label`. */
export const Segmented: Story = {
  args: { variant: 'segmented', defaultValue: 'Lista', 'aria-label': 'Visualização' },
  render: (args) => (
    <RadioGroup {...args} style={{ maxInlineSize: '20rem' }}>
      {options(['Lista', 'Quadro', 'Linha do tempo'])}
    </RadioGroup>
  ),
};
