import type { Meta, StoryObj } from '@storybook/react-vite';
import { Check, Clock, Megaphone, Palette, TriangleAlert } from 'lucide-react';
import { Badge } from './Badge.js';

const meta = {
  title: 'Components/Badge',
  component: Badge,
  tags: ['autodocs'],
  args: { children: 'Rascunho' },
  argTypes: {
    variant: { control: 'inline-radio', options: ['neutral', 'success', 'warning', 'danger'] },
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      <Badge>Rascunho</Badge>
      <Badge variant="success">Pago</Badge>
      <Badge variant="warning">Vence hoje</Badge>
      <Badge variant="danger">Vencido</Badge>
    </div>
  ),
};

/** O ícone reforça a situação para quem não distingue as cores. */
export const WithIcon: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      <Badge variant="success">
        <Check aria-hidden="true" />
        Pago
      </Badge>
      <Badge variant="warning">
        <Clock aria-hidden="true" />
        Vence hoje
      </Badge>
      <Badge variant="danger">
        <TriangleAlert aria-hidden="true" />
        Vencido
      </Badge>
    </div>
  ),
};

/** Etiqueta de assunto: `color` identifica o tema e não diz nada sobre a situação. */
export const Tags: Story = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--azio-space-2)' }}>
      <Badge color="orange">
        <Megaphone aria-hidden="true" />
        Marketing
      </Badge>
      <Badge color="pink">
        <Palette aria-hidden="true" />
        Design
      </Badge>
      <Badge color="blue">Produto</Badge>
      <Badge color="cyan">Dados</Badge>
      <Badge color="teal">Pessoas</Badge>
      <Badge color="green">Financeiro</Badge>
    </div>
  ),
};

/** Quando não usar: para algo clicável. Para filtrar, use `FilterChip`; para agir, `Button`. */
export const WhenNotToUse: Story = { args: { children: 'Só leitura' } };
