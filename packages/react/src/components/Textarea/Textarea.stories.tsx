import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Label } from '../Label/Label.js';
import { Textarea } from './Textarea.js';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { rows: 3 },
  render: (args) => (
    <Field invalid={args.invalid} disabled={args.disabled} style={{ maxInlineSize: '22rem' }}>
      <Label>Mensagem</Label>
      <Textarea rows={args.rows} placeholder="Como podemos ajudar?" />
      <FieldDescription>Até 500 caracteres.</FieldDescription>
      <FieldError>Escreva uma mensagem.</FieldError>
    </Field>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Invalid: Story = { args: { invalid: true } };
export const Disabled: Story = { args: { disabled: true } };
