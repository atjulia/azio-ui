import type { Meta, StoryObj } from '@storybook/react-vite';
import { Card, CardHeader, CardTitle } from '../Card/Card.js';
import { DonutChart } from './DonutChart.js';

const storage = [
  { label: 'Fotos', value: 48, valueText: '48 GB' },
  { label: 'Aplicativos', value: 26, valueText: '26 GB' },
  { label: 'Vídeos', value: 18, valueText: '18 GB' },
  { label: 'Outros', value: 6, valueText: '6 GB' },
];

const meta = {
  title: 'Components/DonutChart',
  component: DonutChart,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { label: 'Uso do armazenamento', data: storage, max: 128, children: '98 GB' },
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    legend: { control: 'inline-radio', options: ['list', 'cards', 'hidden'] },
  },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: '24rem' }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DonutChart>;

export default meta;
type Story = StoryObj<typeof meta>;

/** O `max` é o todo, e o que falta fica vazio. Passe o mouse em uma parte ou no nome dela para destacá-la. */
export const Default: Story = {};

/**
 * Com `max` em cada parte, ela mostra quanto falta para o próprio limite. O `color` mantém a cor de cada uma quando a
 * lista muda.
 */
export const PartsWithLimit: Story = {
  render: () => (
    <Card>
      <CardHeader>
        <CardTitle>Qualidade do sono</CardTitle>
      </CardHeader>
      <DonutChart
        label="Qualidade do sono, por critério"
        data={[
          { label: 'Hora de dormir', value: 22, max: 30, valueText: '22/30', color: 'pink' },
          { label: 'Interrupções', value: 20, max: 20, valueText: '20/20', color: 'blue' },
          { label: 'Duração', value: 44, max: 50, valueText: '44/50', color: 'purple' },
        ]}
      >
        86
      </DonutChart>
    </Card>
  ),
};

export const LegendAsCards: Story = { args: { legend: 'cards' } };

/** Sem a legenda na tela, mostre os nomes e os valores em outro lugar. O leitor de tela continua lendo todos. */
export const HiddenLegend: Story = { args: { legend: 'hidden', size: 'sm' } };

/** Seis é o limite de cores fáceis de distinguir. Uma parte muito pequena aparece como um ponto. */
export const SixParts: Story = {
  args: {
    label: 'Gastos por categoria',
    max: undefined!,
    children: 'R$ 4.210',
    data: [
      { label: 'Moradia', value: 1800, valueText: 'R$ 1.800' },
      { label: 'Mercado', value: 950, valueText: 'R$ 950' },
      { label: 'Transporte', value: 620, valueText: 'R$ 620' },
      { label: 'Lazer', value: 480, valueText: 'R$ 480' },
      { label: 'Saúde', value: 340, valueText: 'R$ 340' },
      { label: 'Assinaturas', value: 20, valueText: 'R$ 20' },
    ],
  },
};

/** Quando não usar: para comparar partes parecidas. Aqui, só os números dizem qual é a maior. Prefira `BarChart`. */
export const WhenNotToUse: Story = {
  args: {
    label: 'Votos por opção',
    max: undefined!,
    children: undefined,
    data: [
      { label: 'Praia', value: 34, valueText: '34' },
      { label: 'Serra', value: 32, valueText: '32' },
      { label: 'Campo', value: 33, valueText: '33' },
    ],
  },
};
