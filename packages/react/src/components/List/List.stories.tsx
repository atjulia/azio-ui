import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar, Ellipsis } from 'lucide-react';
import { Avatar } from '../Avatar/index.js';
import { Badge } from '../Badge/index.js';
import { CheckCircle } from '../CheckCircle/index.js';
import { IconButton } from '../IconButton/index.js';
import { List, ListRow, ListRowButton, ListRowDescription, ListRowTitle } from './List.js';

const meta = {
  title: 'Components/List',
  component: List,
  subcomponents: { ListRow, ListRowTitle, ListRowDescription, ListRowButton },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof List>;

export default meta;
type Story = StoryObj<typeof meta>;

const tasks = [
  { name: 'Enviar contrato para assinatura', project: 'Site novo', due: 'Hoje', done: false },
  { name: 'Revisar orçamento', project: 'Mudança de escritório', due: '12 de março', done: true },
  {
    name: 'Escrever o texto da página de apresentação, com os depoimentos dos clientes',
    project: 'Site novo',
    due: '20 de março',
    done: false,
  },
];

/** A linha toda abre a tarefa. O círculo e as opções funcionam por conta própria. */
export const Default: Story = {
  render: () => (
    <List aria-label="Tarefas">
      {tasks.map((task) => (
        <ListRow
          key={task.name}
          start={<CheckCircle label={`Concluir ${task.name}`} defaultChecked={task.done} />}
          meta={
            <Badge variant={task.due === 'Hoje' ? 'warning' : 'neutral'}>
              <Calendar aria-hidden="true" />
              {task.due}
            </Badge>
          }
          end={
            <IconButton size="sm" variant="ghost" label={`Opções de ${task.name}`}>
              <Ellipsis size={16} aria-hidden="true" />
            </IconButton>
          }
        >
          <ListRowTitle>
            <ListRowButton>{task.name}</ListRowButton>
          </ListRowTitle>
          <ListRowDescription>{task.project}</ListRowDescription>
        </ListRow>
      ))}
    </List>
  ),
};

/** Só leitura, com pessoas. */
export const People: Story = {
  render: () => (
    <List aria-label="Pessoas">
      {['Ana Souza', 'Bruno Lima', 'Carla Dias'].map((name, index) => (
        <ListRow
          key={name}
          start={<Avatar name={name} color={(['blue', 'pink', 'green'] as const)[index]!} />}
          meta={`${index + 2} projetos`}
        >
          <ListRowTitle>{name}</ListRowTitle>
          <ListRowDescription>Design</ListRowDescription>
        </ListRow>
      ))}
    </List>
  ),
};

/** Quando não usar: para comparar valores em colunas, use uma tabela; para destacar poucos itens, `Card`. */
export const WhenNotToUse: Story = {
  render: () => (
    <List aria-label="Exemplo">
      <ListRow>
        <ListRowTitle>Itens do mesmo tipo, um por linha</ListRowTitle>
      </ListRow>
    </List>
  ),
};
