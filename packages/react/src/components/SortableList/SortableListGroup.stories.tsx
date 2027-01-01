import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Badge } from '../Badge/index.js';
import { CheckCircle } from '../CheckCircle/index.js';
import { ListRowButton, ListRowTitle } from '../List/index.js';
import { SortableListGroup } from './SortableListGroup.js';
import type { SortableListGroupLabels } from './SortableListGroup.js';
import { SortableListRow } from './SortableListRow.js';

const meta = {
  title: 'Components/SortableListGroup',
  component: SortableListGroup,
  subcomponents: { SortableListRow },
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof SortableListGroup>;

export default meta;
/** The lists are controlled: each story keeps them. */
type Story = StoryObj;

const labels: SortableListGroupLabels = {
  move: (item) => `Mover ${item}`,
  moveTo: (list) => `Mover para ${list}`,
  moveUp: 'Mover para cima',
  moveDown: 'Mover para baixo',
  moveToTop: 'Mover para o início',
  moveToBottom: 'Mover para o fim',
  moved: ({ item, list, position, total }) => `${item}: ${list}, ${position} de ${total}`,
  empty: 'Nenhuma tarefa.',
};

interface Task {
  id: string;
  name: string;
  due?: string;
}

interface Stage {
  id: string;
  title: string;
  items: readonly Task[];
}

const stages: Stage[] = [
  {
    id: 'before',
    title: 'Antes da mudança',
    items: [
      { id: '1', name: 'Pedir orçamento do transporte', due: 'Hoje' },
      { id: '2', name: 'Separar o que vai para doação' },
      { id: '3', name: 'Avisar os moradores sobre o uso do elevador', due: '12 de março' },
    ],
  },
  {
    id: 'day',
    title: 'No dia',
    items: [
      { id: '4', name: 'Conferir as caixas', due: '20 de março' },
      { id: '5', name: 'Entregar as chaves', due: '20 de março' },
    ],
  },
  { id: 'after', title: 'Depois da mudança', items: [] },
];

function Plan() {
  const [lists, setLists] = useState(stages);
  return (
    <SortableListGroup
      lists={lists}
      onChange={setLists}
      getItemLabel={(task) => task.name}
      labels={labels}
      renderItem={(task) => (
        <SortableListRow
          start={<CheckCircle label={`Concluir ${task.name}`} />}
          meta={
            task.due && (
              <Badge variant={task.due === 'Hoje' ? 'warning' : 'neutral'}>{task.due}</Badge>
            )
          }
        >
          <ListRowTitle>
            <ListRowButton>{task.name}</ListRowButton>
          </ListRowTitle>
        </SortableListRow>
      )}
      renderList={(stage, rows) => (
        <section aria-labelledby={`stage-${stage.id}`}>
          <h2
            id={`stage-${stage.id}`}
            style={{
              margin: '0 0 var(--azio-space-2)',
              fontFamily: 'var(--azio-font-family-heading)',
              fontSize: 'var(--azio-font-size-lg)',
              fontWeight: 'var(--azio-font-weight-heading)',
            }}
          >
            {stage.title}
          </h2>
          {rows}
        </section>
      )}
    />
  );
}

/**
 * Listas que trocam itens entre si. Arraste a linha para outra lista, ou escolha a lista no menu da alça. Pelo menu, o
 * item vai para o fim da outra lista, e o foco vai junto.
 *
 * `renderList` monta cada lista na página, com o título e o que mais houver em volta. Um item pode ser solto em
 * qualquer ponto do que ele devolve.
 */
export const Default: Story = { render: () => <Plan /> };
