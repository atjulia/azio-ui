import type { Meta, StoryObj } from '@storybook/react-vite';
import { Megaphone, Rocket } from 'lucide-react';
import { IconTile } from './IconTile.js';

const meta = {
  title: 'Components/IconTile',
  component: IconTile,
  tags: ['autodocs'],
  args: { children: <Rocket /> },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof IconTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Colors: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <IconTile key={color} {...args} color={color} />
      ))}
    </div>
  ),
};

/** Quando não usar: sozinho, ele não informa nada. Ponha sempre o texto ao lado. */
export const WhenNotToUse: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-3)' }}>
      <IconTile color="orange">
        <Megaphone />
      </IconTile>
      Marketing
    </div>
  ),
};
