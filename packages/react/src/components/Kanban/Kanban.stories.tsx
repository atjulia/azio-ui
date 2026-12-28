import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  BookOpen,
  Box,
  Contrast,
  Heart,
  MessageSquareText,
  Mountain,
  Plus,
  WalletCards,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import type { CategoryColor } from '../../styles/category.js';
import { Badge } from '../Badge/Badge.js';
import type { BadgeVariant } from '../Badge/Badge.js';
import { Button } from '../Button/Button.js';
import { StepProgress } from '../StepProgress/StepProgress.js';
import type { ProgressStep } from '../StepProgress/StepProgress.js';
import { Kanban } from './Kanban.js';
import { KanbanCard, KanbanCardHeader, KanbanCardRow, KanbanCardTitle } from './KanbanCard.js';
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

interface Project {
  id: string;
  title: string;
  category: { name: string; icon: ReactNode; color: CategoryColor };
  progress: string;
  steps: ProgressStep[];
  due: string;
  current?: string;
  late?: string;
}

const PROJECTS: KanbanColumn<Project>[] = [
  {
    id: 'planned',
    title: 'Planejados',
    cards: [
      {
        id: 'run',
        title: 'Correr a primeira prova de 10 km',
        category: { name: 'Saúde', icon: <Heart />, color: 'green' },
        progress: '0 de 6 tarefas',
        steps: [
          { total: 2, done: 0 },
          { total: 2, done: 0 },
          { total: 2, done: 0 },
        ],
        due: 'Começa 11 jan',
      },
      {
        id: 'photo',
        title: 'Fotografar no modo manual',
        category: { name: 'Estudos', icon: <BookOpen />, color: 'blue' },
        progress: '0 de 3 tarefas',
        steps: [
          { total: 2, done: 0 },
          { total: 1, done: 0 },
        ],
        due: 'Começa 1 fev',
      },
    ],
  },
  {
    id: 'doing',
    title: 'Em andamento',
    cards: [
      {
        id: 'trip',
        title: 'Mochilão pela Patagônia',
        category: { name: 'Viagem', icon: <Mountain />, color: 'cyan' },
        progress: '4 de 14 tarefas',
        steps: [
          { total: 3, done: 3 },
          { total: 5, done: 0, active: true },
          { total: 4, done: 1 },
          { total: 2, done: 0 },
        ],
        due: 'Até 4 mar',
        current: 'Renovar o passaporte',
        late: '1 atrasada',
      },
      {
        id: 'english',
        title: 'Inglês até o B2',
        category: { name: 'Idioma', icon: <MessageSquareText />, color: 'orange' },
        progress: '3 de 7 tarefas',
        steps: [
          { total: 3, done: 3 },
          { total: 2, done: 0, active: true },
          { total: 2, done: 0 },
        ],
        due: 'Até 2 jun',
        current: 'Encontrar um parceiro de conversa',
      },
    ],
  },
  {
    id: 'paused',
    title: 'Pausados',
    cards: [
      {
        id: 'savings',
        title: 'Reserva de emergência',
        category: { name: 'Finanças', icon: <WalletCards />, color: 'teal' },
        progress: '2 de 4 tarefas',
        steps: [
          { total: 2, done: 2 },
          { total: 2, done: 0 },
        ],
        due: 'Até 26 ago',
      },
    ],
  },
  {
    id: 'done',
    title: 'Concluídos',
    cards: [
      {
        id: 'site',
        title: 'Site com meu portfólio',
        category: { name: 'Projeto pessoal', icon: <Box />, color: 'pink' },
        progress: '4 de 4 tarefas',
        steps: [
          { total: 2, done: 2 },
          { total: 2, done: 2 },
        ],
        due: 'Concluído',
      },
    ],
  },
];

const late = {
  color: 'var(--azio-color-text-danger)',
  fontWeight: 'var(--azio-font-weight-medium)',
};

function ProjectBoard() {
  const [columns, setColumns] = useState(PROJECTS);
  return (
    <Kanban
      variant="plain"
      label="Projetos"
      columns={columns}
      onChange={setColumns}
      getCardLabel={(project) => project.title}
      renderCard={(project) => (
        <KanbanCard color={project.category.color}>
          <KanbanCardHeader>
            {project.category.icon}
            {project.category.name}
          </KanbanCardHeader>
          <KanbanCardTitle>{project.title}</KanbanCardTitle>
          <StepProgress steps={project.steps} />
          <KanbanCardRow variant="subtle" end={project.due}>
            {project.progress}
          </KanbanCardRow>
          {project.current && (
            <KanbanCardRow end={project.late && <span style={late}>{project.late}</span>}>
              <Contrast role="img" aria-label="Em andamento" />
              {project.current}
            </KanbanCardRow>
          )}
        </KanbanCard>
      )}
      labels={{ ...LABELS, empty: 'Nenhum projeto.' }}
    />
  );
}

/** Projetos com categoria, etapas e prazo. `variant="plain"` tira a moldura das colunas. */
export const Projects: Story = { render: () => <ProjectBoard /> };

const MIXED: KanbanColumn<{ id: string; title: string; content: ReactNode }>[] = [
  {
    id: 'support',
    title: 'Atendimento',
    cards: [
      {
        id: 'ticket',
        title: 'Não consigo entrar na conta',
        content: (
          <KanbanCard>
            <KanbanCardHeader>#1042</KanbanCardHeader>
            <KanbanCardTitle>Não consigo entrar na conta</KanbanCardTitle>
            <KanbanCardRow variant="subtle" end={<Badge variant="danger">Urgente</Badge>}>
              Ana Souza
            </KanbanCardRow>
          </KanbanCard>
        ),
      },
    ],
  },
  {
    id: 'sales',
    title: 'Vendas',
    cards: [
      {
        id: 'deal',
        title: 'Padaria Central',
        content: (
          <KanbanCard color="teal">
            <KanbanCardTitle>Padaria Central</KanbanCardTitle>
            <KanbanCardRow end="Fecha em 12 dias" variant="subtle">
              R$ 4.800
            </KanbanCardRow>
            <StepProgress
              label="2 de 3 etapas da venda"
              steps={[
                { total: 1, done: 1 },
                { total: 1, done: 1 },
                { total: 1, done: 0, active: true },
              ]}
            />
          </KanbanCard>
        ),
      },
    ],
  },
  {
    id: 'orders',
    title: 'Pedidos',
    cards: [
      {
        id: 'order',
        title: 'Pedido 318',
        content: (
          <KanbanCard color="orange">
            <KanbanCardHeader>
              <Box />
              Retirada na loja
            </KanbanCardHeader>
            <KanbanCardTitle>Pedido 318</KanbanCardTitle>
            <p style={{ margin: 0 }}>2 cafés em grãos e 1 filtro de papel.</p>
            <KanbanCardRow
              end={
                <Button variant="secondary" size="sm">
                  Avisar cliente
                </Button>
              }
            >
              R$ 96
            </KanbanCardRow>
          </KanbanCard>
        ),
      },
    ],
  },
];

function MixedBoard() {
  const [columns, setColumns] = useState(MIXED);
  return (
    <Kanban
      label="Exemplos de cartão"
      columns={columns}
      onChange={setColumns}
      getCardLabel={(card) => card.title}
      renderCard={(card) => card.content}
      labels={LABELS}
    />
  );
}

/** As mesmas peças em outros assuntos, misturadas com `Badge`, `Button` e texto comum. */
export const Slots: Story = { render: () => <MixedBoard /> };

function CustomizedBoard() {
  const [columns, setColumns] = useState(TASKS);
  return (
    <Kanban
      label="Tarefas da equipe"
      columns={columns}
      onChange={setColumns}
      getCardLabel={(task) => task.title}
      renderCard={(task) => (
        <KanbanCard>
          <KanbanCardTitle>{task.title}</KanbanCardTitle>
        </KanbanCard>
      )}
      renderColumnHeader={(column) => (
        <>
          <h3 style={{ margin: 0, fontSize: 'inherit' }}>{column.title}</h3>
          <span style={{ marginInlineStart: 'auto' }}>
            <Badge variant={column.id === 'done' ? 'success' : 'neutral'}>
              {column.cards.length} de 5
            </Badge>
          </span>
        </>
      )}
      renderColumnFooter={(column) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setColumns((current) =>
              current.map((other) =>
                other.id === column.id
                  ? {
                      ...other,
                      cards: [
                        ...other.cards,
                        { id: crypto.randomUUID(), title: 'Nova tarefa', owner: 'Você' },
                      ],
                    }
                  : other,
              ),
            )
          }
        >
          <Plus />
          Adicionar em {column.title}
        </Button>
      )}
      labels={LABELS}
      style={{ '--azio-kanban-column-width': '18rem' } as React.CSSProperties}
    />
  );
}

/** `renderColumnHeader`, `renderColumnFooter` e largura das colunas definidos pela aplicação. */
export const Customized: Story = { render: () => <CustomizedBoard /> };
