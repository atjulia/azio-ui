import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.js';
import { Tooltip } from './Tooltip.js';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: {
    content: 'Todos com o link poderão ver.',
    children: <Button variant="secondary">Compartilhar</Button>,
  },
  argTypes: {
    content: { control: 'text' },
    children: { control: false },
    type: { control: 'inline-radio', options: ['description', 'label'] },
    side: { control: 'inline-radio', options: ['top', 'bottom', 'start', 'end'] },
  },
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Em botões só com ícone, o tooltip é o nome acessível: não precisa de `aria-label`. */
export const IconButton: Story = {
  args: {
    type: 'label',
    content: 'Fechar',
    children: (
      <Button variant="ghost">
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M4 4l8 8M12 4l-8 8"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </Button>
    ),
  },
};

/** Depois do primeiro, os vizinhos abrem sem espera. */
export const Sides: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
      {(['top', 'bottom', 'start', 'end'] as const).map((side) => (
        <Tooltip key={side} side={side} content={`Aparece em ${side}`}>
          <Button variant="secondary">{side}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};
