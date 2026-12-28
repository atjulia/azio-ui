import type { Meta, StoryObj } from '@storybook/react-vite';
import { Kbd } from './Kbd.js';

const meta = {
  title: 'Components/Kbd',
  component: Kbd,
  tags: ['autodocs'],
  args: { children: '⌘K' },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Quando não usar: como único jeito de contar que uma ação existe. O atalho só acompanha a ação. */
export const WhenNotToUse: Story = {
  render: () => (
    <span>
      Buscar <Kbd>⌘K</Kbd>
    </span>
  ),
};
