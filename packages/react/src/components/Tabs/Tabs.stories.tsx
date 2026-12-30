import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppWindow, Code } from 'lucide-react';
import { Badge } from '../Badge/Badge.js';
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Tab, TabList, TabPanel, Tabs } from './Tabs.js';

const meta = {
  title: 'Components/Tabs',
  component: Tabs,
  subcomponents: { TabList, Tab, TabPanel },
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

/**
 * Um grupo compacto, da largura das abas, para trocar de visualização dentro de um cartão ou de uma barra.
 * Para as seções de uma página, prefira a linha. Para escolher um valor em um formulário, use
 * `RadioGroup variant="segmented"`.
 */
export const Pill: Story = {
  render: () => (
    <Tabs defaultValue="previa">
      <TabList variant="pill" aria-label="Exemplo">
        <Tab value="previa">
          <AppWindow /> Prévia
        </Tab>
        <Tab value="codigo">
          <Code /> Código
        </Tab>
        <Tab value="notas">Notas</Tab>
      </TabList>
      <TabPanel value="previa">Como o componente aparece na página.</TabPanel>
      <TabPanel value="codigo">O código do exemplo.</TabPanel>
      <TabPanel value="notas">O que mudou nesta versão.</TabPanel>
    </Tabs>
  ),
};

/** Um `Badge` depois do texto mostra quantos itens há em cada aba. */
export const WithCount: Story = {
  render: () => (
    <Tabs defaultValue="abertos" style={{ maxInlineSize: '32rem' }}>
      <TabList aria-label="Pedidos">
        <Tab value="abertos">
          Abertos <Badge>12</Badge>
        </Tab>
        <Tab value="entregues">
          Entregues <Badge>48</Badge>
        </Tab>
      </TabList>
      <TabPanel value="abertos">12 pedidos esperam envio.</TabPanel>
      <TabPanel value="entregues">48 pedidos entregues neste mês.</TabPanel>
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
