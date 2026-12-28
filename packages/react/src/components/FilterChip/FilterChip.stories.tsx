import type { Meta, StoryObj } from '@storybook/react-vite';
import { Paperclip } from 'lucide-react';
import { FilterChip } from './FilterChip.js';

const meta = {
  title: 'Components/FilterChip',
  component: FilterChip,
  tags: ['autodocs'],
  args: { children: 'Atrasadas', count: 4 },
} satisfies Meta<typeof FilterChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Vários podem ficar ligados. O grupo tem um nome para o leitor de tela. */
export const Group: Story = {
  render: () => (
    <div
      role="group"
      aria-label="Filtrar tarefas"
      style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}
    >
      <FilterChip defaultPressed count={4}>
        Atrasadas
      </FilterChip>
      <FilterChip count={12}>Minhas</FilterChip>
      <FilterChip>
        <Paperclip size={14} aria-hidden="true" />
        Com anexo
      </FilterChip>
      <FilterChip defaultPressed>Sem prazo</FilterChip>
      <FilterChip disabled count={0}>
        Bloqueadas
      </FilterChip>
    </div>
  ),
};

/**
 * Quando não usar: para escolher uma única opção, use `RadioGroup variant="chip"`. Para trocar de
 * seção, `Tabs`.
 */
export const WhenNotToUse: Story = { args: { children: 'Um filtro que liga e desliga' } };
