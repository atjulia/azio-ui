import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressRing } from './ProgressRing.js';

const meta = {
  title: 'Components/ProgressRing',
  component: ProgressRing,
  tags: ['autodocs'],
  args: { label: 'Site novo', value: 3, max: 5, valueText: '60%', children: '60%' },
  argTypes: { size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
} satisfies Meta<typeof ProgressRing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: (args) => (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 'var(--azio-space-5)',
      }}
    >
      <ProgressRing {...args} size="sm" />
      <ProgressRing {...args} />
      <ProgressRing {...args} size="lg" color="green" />
    </div>
  ),
};

/** Do zero ao fim. Em zero, o círculo fica vazio. */
export const Values: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-5)' }}>
      {[0, 25, 75, 100].map((value) => (
        <ProgressRing
          key={value}
          label="Progresso"
          value={value}
          valueText={`${value}%`}
          color="teal"
        >
          {value}%
        </ProgressRing>
      ))}
    </div>
  ),
};

/** Quando não usar: em listas para comparar itens. Barras alinhadas são mais fáceis de comparar. */
export const WhenNotToUse: Story = {};
