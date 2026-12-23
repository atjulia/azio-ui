import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge } from './Badge.js';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Rascunho' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'success', 'warning', 'danger'] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      <Badge>Rascunho</Badge>
      <Badge variant="success">Pago</Badge>
      <Badge variant="warning">Vence hoje</Badge>
      <Badge variant="danger">Vencido</Badge>
    </div>
  ),
};
