import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardHeader, CardTitle } from '../Card/Card.js';
import { ProgressRings } from './ProgressRings.js';

const meta = {
  title: 'Components/ProgressRings',
  component: ProgressRings,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Atividade de hoje',
    data: [
      { label: 'Movimento', value: 360, max: 600, valueText: '360 kcal', color: 'pink' },
      { label: 'Exercício', value: 13, max: 30, valueText: '13 min', color: 'green' },
      { label: 'Corrida', value: 3.6, max: 5, valueText: '3,6 km', color: 'blue' },
    ],
  },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    legend: { control: 'inline-radio', options: ['list', 'cards', 'hidden'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '26rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProgressRings>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Um anel para cada meta, do lado de fora para o de dentro. O `max` de cada item é a meta. */
export const Default: Story = {};

export const InCard: Story = {
  render: (args) => (
    <Card>
      <CardHeader>
        <CardTitle>Atividade</CardTitle>
      </CardHeader>
      <ProgressRings {...args} />
    </Card>
  ),
};

/** Do zero ao fim. Em 95%, ainda dá para ver que falta. Acima da meta, o anel fica completo e o texto diz quanto foi. */
export const Values: Story = {
  args: {
    label: 'Metas do mês',
    size: 'md',
    legend: 'list',
    data: [
      { label: 'Vendas', value: 95, valueText: '95%' },
      { label: 'Visitas', value: 130, valueText: '130%' },
      { label: 'Contratos', value: 4, valueText: '4%' },
      { label: 'Indicações', value: 0, valueText: '0%' },
    ],
  },
};

/** Com algo no meio, como o número principal, os anéis afinam para deixar espaço. */
export const WithCenter: Story = { args: { children: '56%' } };

/** Quando não usar: para uma meta só, use `ProgressRing`; para comparar várias, `ProgressBar`. */
export const WhenNotToUse: Story = {
  args: { data: [{ label: 'Movimento', value: 360, max: 600, valueText: '360 kcal' }] },
};
