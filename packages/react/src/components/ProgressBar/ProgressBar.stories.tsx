import type { Meta, StoryObj } from '@storybook/react-vite';
import { ProgressBar } from './ProgressBar.js';

const meta = {
  title: 'Components/ProgressBar',
  component: ProgressBar,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { label: 'Armazenamento', value: 6.5, max: 10, valueText: '6,5 de 10 GB' },
} satisfies Meta<typeof ProgressBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Um trecho para cada parte, com largura proporcional ao tamanho dela. */
export const Segmented: Story = {
  render: () => (
    <ProgressBar
      label="Lançamento do site"
      valueText="9 de 16 tarefas"
      parts={[
        { total: 4, done: 4, color: 'green' },
        { total: 7, done: 4, color: 'blue' },
        { total: 5, done: 1, color: 'orange' },
      ]}
    />
  ),
};

/** Com o nome só para o leitor de tela, quando ele já aparece ao lado. */
export const LabelHidden: Story = { args: { labelHidden: true } };

export const Colors: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-5)' }}>
      {(['blue', 'cyan', 'teal', 'green', 'orange', 'pink', 'purple'] as const).map(
        (color, index) => (
          <ProgressBar
            key={color}
            color={color}
            label={`Projeto ${index + 1}`}
            value={(index + 1) * 15}
            valueText={`${(index + 1) * 15}%`}
          />
        ),
      )}
    </div>
  ),
};

/** Quando não usar: para as etapas de um processo, `StepProgress`; para esperar, `Spinner`. */
export const WhenNotToUse: Story = { args: { label: 'Quanto já foi feito' } };
