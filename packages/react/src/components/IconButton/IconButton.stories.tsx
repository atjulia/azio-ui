import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pencil, Trash2, X } from 'lucide-react';
import { fn } from 'storybook/test';
import { Button } from '../Button/Button.js';
import { IconButton } from './IconButton.js';

const meta = {
  title: 'Components/IconButton',
  component: IconButton,
  tags: ['autodocs'],
  args: { label: 'Fechar', children: <X />, onClick: fn() },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      <IconButton label="Editar">
        <Pencil />
      </IconButton>
      <IconButton label="Editar" variant="secondary">
        <Pencil />
      </IconButton>
      <IconButton label="Editar" variant="primary">
        <Pencil />
      </IconButton>
      <IconButton label="Excluir" variant="danger">
        <Trash2 />
      </IconButton>
    </div>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-2)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <IconButton key={size} {...args} size={size} variant="secondary" />
      ))}
    </div>
  ),
};

/** Quando não usar: se o ícone sozinho deixa dúvida, prefira um `Button` com texto. */
export const WhenNotToUse: Story = {
  render: () => (
    <Button variant="secondary">
      <Pencil />
      Renomear projeto
    </Button>
  ),
};
