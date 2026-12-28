import type { Meta, StoryObj } from '@storybook/react-vite';
import { List, ListRow } from '../List/index.js';
import { Skeleton } from './Skeleton.js';

const meta = {
  title: 'Components/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { style: { inlineSize: '60%' } },
} satisfies Meta<typeof Skeleton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)', maxInlineSize: '20rem' }}>
      <Skeleton shape="block" style={{ blockSize: 120 }} />
      <Skeleton shape="circle" style={{ inlineSize: 40 }} />
      <div>
        <Skeleton />
        <Skeleton style={{ inlineSize: '70%' }} />
      </div>
    </div>
  ),
};

/** Tem a forma do que vai chegar, e a tela não pula. O aviso para o leitor de tela é da aplicação. */
export const InAList: Story = {
  render: () => (
    <div aria-busy="true">
      <List aria-label="Tarefas">
        {['55%', '70%', '40%'].map((width) => (
          <ListRow key={width} start={<Skeleton shape="circle" style={{ inlineSize: 24 }} />}>
            <Skeleton style={{ inlineSize: width }} />
            <Skeleton style={{ inlineSize: '25%' }} />
          </ListRow>
        ))}
      </List>
    </div>
  ),
};

/** Quando não usar: em esperas curtas ou dentro de um botão. Use `Spinner` ou `loading`. */
export const WhenNotToUse: Story = {};
