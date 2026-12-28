import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Badge } from '../Badge/Badge.js';
import type { BadgeVariant } from '../Badge/Badge.js';
import { Kanban } from './Kanban.js';
import type { KanbanLabels } from './Kanban.js';
import type { KanbanColumn } from './moveCard.js';

interface Task {
  id: string;
  title: string;
  owner: string;
  due?: { text: string; variant: BadgeVariant };
}

const LABELS: KanbanLabels = {
  move: (card) => `Mover ${card}`,
  moveTo: (column) => `Mover para ${column}`,
  moveUp: 'Mover para cima',
  moveDown: 'Mover para baixo',
  moved: ({ card, column, position, total }) => `${card}: ${column}, ${position} de ${total}.`,
  empty: 'Nenhuma tarefa.',
};

const TASKS: KanbanColumn<Task>[] = [
  {
    id: 'todo',
    title: 'A fazer',
    cards: [
      {
        id: '1',
        title: 'Revisar contrato de aluguel',
        owner: 'Ana Souza',
        due: { text: 'Vence hoje', variant: 'warning' },
      },
      { id: '2', title: 'Definir pauta da reunião', owner: 'Bruno Lima' },
      {
        id: '3',
        title: 'Responder a pesquisa de clima',
        owner: 'Célia Ramos',
        due: { text: 'Atrasada', variant: 'danger' },
      },
    ],
  },
  {
    id: 'doing',
    title: 'Em andamento',
    cards: [{ id: '4', title: 'Organizar o arquivo de notas', owner: 'Davi Reis' }],
  },
  { id: 'done', title: 'Concluído', cards: [] },
];

function Board({ style }: { style?: React.CSSProperties }) {
  const [columns, setColumns] = useState(TASKS);
  return (
    <Kanban
      label="Tarefas da equipe"
      columns={columns}
      onChange={setColumns}
      getCardLabel={(task) => task.title}
      renderCard={(task) => (
        <div style={{ display: 'grid', gap: 'var(--azio-space-1)', justifyItems: 'start' }}>
          <span style={{ fontWeight: 'var(--azio-font-weight-medium)' }}>{task.title}</span>
          <span style={{ color: 'var(--azio-color-text-subtle)' }}>{task.owner}</span>
          {task.due && <Badge variant={task.due.variant}>{task.due.text}</Badge>}
        </div>
      )}
      labels={LABELS}
      style={style}
    />
  );
}

const meta = {
  title: 'Components/Kanban',
  component: Kanban,
  tags: ['autodocs'],
  parameters: { layout: 'padded', controls: { disable: true } },
  args: {
    label: 'Tarefas da equipe',
    columns: [],
    onChange: () => {},
    getCardLabel: () => '',
    renderCard: () => null,
    labels: LABELS,
  },
  render: () => <Board />,
} satisfies Meta<typeof Kanban>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Arraste um cartão, ou use o botão dele para escolher aonde mover. */
export const Default: Story = {};

/** Com altura definida, cada coluna rola por conta própria. */
export const FixedHeight: Story = {
  render: () => <Board style={{ blockSize: '18rem' }} />,
};
