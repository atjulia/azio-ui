import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Button } from './Button.js';

const meta = {
  title: 'Components/Button',
  component: Button,
  tags: ['autodocs'],
  args: {
    children: 'Salvar alterações',
    onClick: fn(),
  },
  argTypes: {
    variant: { control: 'inline-radio', options: ['primary', 'secondary', 'ghost', 'danger'] },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  args: { variant: 'primary' },
};

export const Secondary: Story = {
  args: { variant: 'secondary' },
};

export const Ghost: Story = {
  args: { variant: 'ghost' },
};

export const Danger: Story = {
  args: { variant: 'danger', children: 'Excluir projeto' },
};

export const Sizes: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
      <Button {...args} size="sm">
        Pequeno
      </Button>
      <Button {...args} size="md">
        Médio
      </Button>
      <Button {...args} size="lg">
        Grande
      </Button>
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
      <Button {...args} variant="primary" disabled />
      <Button {...args} variant="secondary" disabled />
      <Button {...args} variant="ghost" disabled />
      <Button {...args} variant="danger" disabled />
    </div>
  ),
};

export const Loading: Story = {
  render: (args) => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
      <Button {...args} variant="primary" loading />
      <Button {...args} variant="secondary" loading />
      <Button {...args} variant="ghost" loading />
      <Button {...args} variant="danger" loading />
    </div>
  ),
};

/** O foco continua no botão, e o resultado é anunciado em um `role="status"`. */
export const LoadingOnClick: Story = {
  render: (args) => {
    function Example() {
      const [state, setState] = useState<'idle' | 'saving' | 'saved'>('idle');
      return (
        <div style={{ display: 'flex', gap: 'var(--azio-space-3)', alignItems: 'center' }}>
          <Button
            {...args}
            loading={state === 'saving'}
            onClick={() => {
              setState('saving');
              setTimeout(() => setState('saved'), 2000);
            }}
          />
          <span role="status">{state === 'saved' && 'Alterações salvas.'}</span>
        </div>
      );
    }
    return <Example />;
  },
};

/** Botões só com ícone precisam de `aria-label`: sem texto, não há nome acessível. */
export const IconOnly: Story = {
  args: {
    variant: 'ghost',
    'aria-label': 'Fechar',
    children: (
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M4 4l8 8M12 4l-8 8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
};
