import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Label } from '../Label/Label.js';
import { Select } from './Select.js';

const meta = {
  title: 'Components/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    placeholder: 'Selecione',
    onChange: fn(),
    children: (
      <>
        <option value="pr">Paraná</option>
        <option value="rs">Rio Grande do Sul</option>
        <option value="sc">Santa Catarina</option>
        <option value="sp">São Paulo</option>
      </>
    ),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    children: { control: false },
  },
  render: (args) => (
    <Field style={{ maxInlineSize: '22rem' }}>
      <Label>Estado</Label>
      <Select {...args} />
      <FieldDescription>Onde a empresa está registrada.</FieldDescription>
    </Field>
  ),
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opcional: o texto provisório continua na lista, para desfazer a escolha. */
export const Default: Story = {};

export const Invalid: Story = {
  render: (args) => (
    <Field invalid required style={{ maxInlineSize: '22rem' }}>
      <Label>Estado</Label>
      <Select {...args} />
      <FieldError>Escolha o estado.</FieldError>
    </Field>
  ),
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'sc' } };

/** Listas longas ficam mais fáceis de percorrer com `<optgroup>`. */
export const Grouped: Story = {
  args: {
    children: (
      <>
        <optgroup label="Sul">
          <option value="pr">Paraná</option>
          <option value="rs">Rio Grande do Sul</option>
          <option value="sc">Santa Catarina</option>
        </optgroup>
        <optgroup label="Sudeste">
          <option value="mg">Minas Gerais</option>
          <option value="sp">São Paulo</option>
        </optgroup>
      </>
    ),
  },
};

/** Mesmas alturas do Button e do Input. */
export const SizesWithButton: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)', inlineSize: '24rem' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
          <Select {...args} size={size} aria-label={`Estado ${size}`} />
          <Button size={size} variant="secondary">
            Filtrar
          </Button>
        </div>
      ))}
    </div>
  ),
};
