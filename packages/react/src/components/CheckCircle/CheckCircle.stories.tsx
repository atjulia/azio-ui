import type { Meta, StoryObj } from '@storybook/react-vite';
import { Tooltip } from '../Tooltip/index.js';
import { CheckCircle } from './CheckCircle.js';

const meta = {
  title: 'Components/CheckCircle',
  component: CheckCircle,
  tags: ['autodocs'],
  args: { label: 'Concluir Enviar contrato' },
} satisfies Meta<typeof CheckCircle>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Clique para concluir. Aberto, ele fica vazio, para não parecer concluído. */
export const Default: Story = {};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
      <CheckCircle label="Aberta" />
      <CheckCircle label="Concluída" defaultChecked />
      <Tooltip content="Conclua Revisar orçamento antes">
        <CheckCircle label="Bloqueada" blocked />
      </Tooltip>
    </div>
  ),
};

/** Quando não usar: em formulários e para selecionar itens. Use `Checkbox`. */
export const WhenNotToUse: Story = {};
