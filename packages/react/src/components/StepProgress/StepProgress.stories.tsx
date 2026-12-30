import type { Meta, StoryObj } from '@storybook/react-vite';
import { StepProgress } from './StepProgress.js';

const meta = {
  title: 'Components/StepProgress',
  component: StepProgress,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    label: '4 de 14 tarefas',
    steps: [
      { total: 3, done: 3 },
      { total: 5, done: 0, active: true },
      { total: 4, done: 1 },
      { total: 2, done: 0 },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '24rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StepProgress>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Colors: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-5)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map((color) => (
        <StepProgress key={color} {...args} color={color} />
      ))}
    </div>
  ),
};
