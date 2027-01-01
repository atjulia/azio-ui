import type { Meta, StoryObj } from '@storybook/react-vite';
import { Calendar, Ellipsis } from 'lucide-react';
import { useState } from 'react';
import { Avatar } from '../Avatar/index.js';
import { Badge } from '../Badge/index.js';
import { CheckCircle } from '../CheckCircle/index.js';
import { IconButton } from '../IconButton/index.js';
import { ListRowButton, ListRowDescription, ListRowTitle } from '../List/index.js';
import { SortableList } from './SortableList.js';
import type { SortableListLabels } from './SortableList.js';
import { SortableListRow } from './SortableListRow.js';

const meta = {
  title: 'Components/SortableList',
  component: SortableList,
  subcomponents: { SortableListRow },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SortableList>;

export default meta;
/** The list is controlled: each story keeps its items. */
type Story = StoryObj;

const labels: SortableListLabels = {
  move: (item) => `Mover ${item}`,
  moveUp: 'Mover para cima',
  moveDown: 'Mover para baixo',
  moveToTop: 'Mover para o início',
  moveToBottom: 'Mover para o fim',
  moved: ({ item, position, total }) => `${item}: ${position} de ${total}`,
};

const tasks = [
  { id: '1', name: 'Enviar contrato para assinatura', project: 'Site novo', due: 'Hoje' },
  { id: '2', name: 'Revisar orçamento', project: 'Mudança de escritório', due: '12 de março' },
  {
    id: '3',
    name: 'Escrever o texto da página de apresentação, com os depoimentos dos clientes',
    project: 'Site novo',
    due: '20 de março',
  },
  { id: '4', name: 'Reservar a sala', project: 'Encontro anual', due: '2 de abril' },
];

function Tasks() {
  const [items, setItems] = useState(tasks);
  return (
    <SortableList
      aria-label="Tarefas"
      items={items}
      onChange={setItems}
      getItemLabel={(task) => task.name}
      labels={labels}
      renderItem={(task) => (
        <SortableListRow
          start={<CheckCircle label={`Concluir ${task.name}`} />}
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
        </SortableListRow>
      )}
    />
  );
}

/**
 * Arraste a linha, ou use a alça no fim dela para escolher para onde mover: é o caminho do teclado, do leitor de tela
 * e de quem não consegue arrastar. As peças da linha são as mesmas do `List`.
 */
export const Default: Story = { render: () => <Tasks /> };

const people = [
  { id: 'ana', name: 'Ana Souza', color: 'blue' },
  { id: 'bruno', name: 'Bruno Lima', color: 'pink' },
  { id: 'carla', name: 'Carla Dias', color: 'green' },
] as const;

function Queue() {
  const [items, setItems] = useState<readonly (typeof people)[number][]>(people);
  return (
    <SortableList
      aria-label="Fila de atendimento"
      items={items}
      onChange={(next) => setItems(next)}
      getItemLabel={(person) => person.name}
      labels={labels}
      renderItem={(person) => (
        <SortableListRow start={<Avatar name={person.name} color={person.color} />}>
          <ListRowTitle>{person.name}</ListRowTitle>
        </SortableListRow>
      )}
    />
  );
}

/** Só o conteúdo e a alça. */
export const People: Story = { render: () => <Queue /> };

/**
 * Quando não usar: se a ordem vem dos dados, como a data ou o nome, use `List`; se os itens mudam de uma lista para
 * outra, use `SortableListGroup` ou, em colunas, `Kanban`; para comparar colunas de valores, use `Table`.
 */
export const WhenNotToUse: Story = { render: () => <Queue /> };
