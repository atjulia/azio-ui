import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { defaultValue: 'geral' },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** O que foi digitado em "Geral" continua lá ao trocar de aba e voltar. */
export const Default: Story = {
  render: () => (
    <Tabs defaultValue="geral" style={{ maxInlineSize: '32rem' }}>
      <TabList aria-label="Configurações">
        <Tab value="geral">Geral</Tab>
        <Tab value="equipe">Equipe</Tab>
        <Tab value="integracoes" disabled>
          Integrações
        </Tab>
        <Tab value="plano">Plano</Tab>
      </TabList>
      <TabPanel value="geral" tabIndex={-1}>
        <Field>
          <Label>Nome da empresa</Label>
          <Input />
        </Field>
      </TabPanel>
      <TabPanel value="equipe">Três pessoas têm acesso a esta conta.</TabPanel>
      <TabPanel value="integracoes">Nenhuma integração ativa.</TabPanel>
      <TabPanel value="plano">Plano mensal, renovado todo dia 5.</TabPanel>
    </Tabs>
  ),
};

const MONTHS = 'Janeiro Fevereiro Março Abril Maio Junho Julho Agosto Setembro'.split(' ');

/** Sem espaço para todas, a lista rola. */
export const Overflow: Story = {
  render: () => (
    <Tabs defaultValue="Janeiro" style={{ maxInlineSize: '22rem' }}>
      <TabList aria-label="Mês">
        {MONTHS.map((month) => (
          <Tab key={month} value={month}>
            {month}
          </Tab>
        ))}
      </TabList>
      {MONTHS.map((month) => (
        <TabPanel key={month} value={month}>
          Resultados de {month.toLowerCase()}.
        </TabPanel>
      ))}
    </Tabs>
  ),
};
