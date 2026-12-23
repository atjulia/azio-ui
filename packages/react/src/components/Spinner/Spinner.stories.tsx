import type { Meta, StoryObj } from '@storybook/react-vite';
import { Spinner } from './Spinner.js';

const meta = {
  title: 'Components/Spinner',
  component: Spinner,
  tags: ['autodocs'],
  args: { label: 'Carregando pedidos' },
} satisfies Meta<typeof Spinner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Com texto visível, o Spinner é decorativo. */
export const WithText: Story = {
  render: () => (
    <div
      role="status"
      style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-2)' }}
    >
      <Spinner />
      Carregando pedidos…
    </div>
  ),
};

/** O tamanho acompanha o `font-size`. */
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--azio-space-4)' }}>
      <Spinner label="Pequeno" style={{ fontSize: 'var(--azio-font-size-xs)' }} />
      <Spinner label="Médio" style={{ fontSize: 'var(--azio-font-size-md)' }} />
      <Spinner label="Grande" style={{ fontSize: 'var(--azio-space-8)' }} />
    </div>
  ),
};
