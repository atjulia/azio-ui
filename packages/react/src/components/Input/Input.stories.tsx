import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { Input } from './Input.js';

/**
 * Campo de texto de uma linha. Use dentro de um `Field` com `Label`; sozinho, passe
 * `aria-label`.
 */
const meta = {
  title: 'Components/Input',
  component: Input,
  tags: ['autodocs'],
  args: {
    'aria-label': 'Nome',
    placeholder: 'Digite seu nome',
    onChange: fn(),
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    type: {
      control: 'select',
      options: ['text', 'email', 'password', 'search', 'tel', 'url', 'number', 'date'],
    },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Invalid: Story = {
  args: { invalid: true, defaultValue: 'valor inválido' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Mesmas alturas do Button: compõem na mesma linha. */
export const SizesWithButton: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)', inlineSize: '24rem' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
          <Input {...args} size={size} aria-label={`Busca ${size}`} placeholder="Buscar" />
          <Button size={size} variant="secondary">
            Buscar
          </Button>
        </div>
      ))}
    </div>
  ),
};
