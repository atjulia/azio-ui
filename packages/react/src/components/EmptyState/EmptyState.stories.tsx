import type { Meta, StoryObj } from '@storybook/react-vite';
import { Inbox, SearchX } from 'lucide-react';
import { Button } from '../Button/index.js';
import { EmptyState, ErrorState } from './EmptyState.js';

const meta = {
  title: 'Components/EmptyState',
  component: EmptyState,
  subcomponents: { ErrorState },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    icon: <Inbox size={20} />,
    title: 'Nenhuma tarefa ainda',
    description: 'Crie a primeira para acompanhar o que falta fazer neste projeto.',
    children: <Button>Nova tarefa</Button>,
  },
  argTypes: { icon: { control: false }, children: { control: false } },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Uma busca sem resultado oferece um jeito de voltar. */
export const NoResults: Story = {
  args: {
    icon: <SearchX size={20} />,
    title: 'Nada encontrado para “orçamento”',
    description: 'Confira a escrita ou remova os filtros.',
    children: <Button variant="secondary">Limpar filtros</Button>,
  },
};

/** `ErrorState`: o conteúdo não carregou. É anunciado quando aparece. */
export const Error: Story = {
  render: () => (
    <ErrorState
      title="Não foi possível carregar as tarefas"
      description="Confira sua conexão. O que você já salvou está seguro."
      retryLabel="Tentar de novo"
      onRetry={() => {}}
    />
  ),
};

/** Quando não usar: se o conteúdo continua na tela, mostre o problema com `Alert`. */
export const WhenNotToUse: Story = {};
