import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Card } from '../Card/Card.js';
import { Calendar } from './Calendar.js';

const meta = {
  title: 'Components/Calendar',
  component: Calendar,
  tags: ['autodocs'],
  args: {
    locale: 'pt-BR',
    defaultValue: '2026-12-23',
    previousLabel: 'Mês anterior',
    nextLabel: 'Próximo mês',
    onValueChange: fn(),
  },
  argTypes: {
    value: { control: false },
    firstDayOfWeek: { control: 'inline-radio', options: [0, 1, 6] },
  },
} satisfies Meta<typeof Calendar>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * As setas andam por dia e por semana, Home e End vão ao começo e ao fim da semana, e Page Up e Page Down
 * trocam o mês (com Shift, o ano). O ponto marca hoje. Os nomes dos meses e dos dias vêm de `locale`.
 */
export const Default: Story = {};

/** O calendário não tem moldura: ela vem de onde ele está. */
export const InsideCard: Story = {
  render: (args) => (
    <Card>
      <Calendar {...args} />
    </Card>
  ),
};

const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

/**
 * `min` e `max` limitam o período, e `isDateDisabled` recusa dias dentro dele, como fins de semana e
 * feriados. O teclado passa por esses dias, e o leitor de tela diz que não estão disponíveis.
 */
export const UnavailableDays: Story = {
  args: { min: '2026-12-08', max: '2027-02-26', isDateDisabled: isWeekend },
};

/** Boa parte da Europa começa a semana na segunda-feira. */
export const WeekStartsOnMonday: Story = {
  args: { locale: 'pt-PT', firstDayOfWeek: 1 },
};
