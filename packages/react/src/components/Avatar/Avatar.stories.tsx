import type { Meta, StoryObj } from '@storybook/react-vite';
import { UserRound } from 'lucide-react';
import { IconTile } from '../IconTile/IconTile.js';
import { Avatar } from './Avatar.js';

const meta = {
  title: 'Components/Avatar',
  component: Avatar,
  tags: ['autodocs'],
  args: { name: 'Ana Souza' },
} satisfies Meta<typeof Avatar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Sem imagem, ou se ela falhar, aparecem as iniciais. */
export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-3)' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Avatar key={size} {...args} size={size} />
      ))}
    </div>
  ),
};

export const Colors: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <Avatar key={color} name="Ana Souza" color={color} />
      ))}
    </div>
  ),
};

/** Quando não usar: para um assunto, e não uma pessoa ou empresa, use `IconTile`. */
export const WhenNotToUse: Story = {
  render: () => (
    <IconTile color="blue">
      <UserRound />
    </IconTile>
  ),
};
