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
