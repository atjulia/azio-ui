import {
  Alert,
  AlertTitle,
  Button,
  Checkbox,
  Field,
  Input,
  Label,
  Switch,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from '@azio-ui/react';
import { createThemeCss } from '@azio-ui/tokens';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { graphite } from './graphite';

function Settings() {
  return (
    <Tabs defaultValue="geral" style={{ maxInlineSize: '28rem' }}>
      <TabList aria-label="Configurações">
        <Tab value="geral">Geral</Tab>
        <Tab value="avisos">Avisos</Tab>
      </TabList>
      <TabPanel value="geral">
        <div style={{ display: 'grid', gap: 'var(--azio-space-5)' }}>
          <Field>
            <Label>Nome da equipe</Label>
            <Input defaultValue="Estúdio Aurora" />
          </Field>
          <Field orientation="horizontal">
            <Checkbox defaultChecked />
            <Label>Enviar resumo semanal</Label>
          </Field>
          <Field orientation="horizontal">
            <Switch defaultChecked />
            <Label>Modo compacto</Label>
          </Field>
          <div style={{ display: 'flex', gap: 'var(--azio-space-3)' }}>
            <Button>Salvar</Button>
            <Button variant="secondary">Cancelar</Button>
          </div>
        </div>
      </TabPanel>
      <TabPanel value="avisos">
        <Alert variant="success">
          <AlertTitle>As cores de situação não mudam</AlertTitle>
          Sucesso, atenção e perigo têm o mesmo significado em qualquer marca.
        </Alert>
      </TabPanel>
    </Tabs>
  );
}

const meta = {
  title: 'Foundations/Temas',
  parameters: { layout: 'padded' },
  args: { action: '#7c3aed', accent: '#7c3aed' },
  argTypes: {
    action: { control: 'color', description: 'O que a pessoa pode fazer' },
    accent: { control: 'color', description: 'O que está selecionado, focado ou é link' },
  },
  render: ({ action, accent }) => (
    <>
      {/* O seletor de cores do Storybook pode passar por formatos que não são `#rrggbb`. */}
      {[action, accent].every((color) => /^#[0-9a-f]{6}$/i.test(color)) && (
        <style>{createThemeCss({ action, accent })}</style>
      )}
      <Settings />
    </>
  ),
} satisfies Meta<{ action: string; accent: string }>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Troque as cores nos controles, e o tema na barra superior. */
export const Brand: Story = { name: 'Cores da marca' };

/** Cores exatas, fontes e raios definidos pela aplicação, em `graphite.ts`. */
export const FullTheme: Story = {
  name: 'Tema completo',
  parameters: { controls: { disable: true } },
  render: () => (
    <>
      <style>{createThemeCss(graphite)}</style>
      <Settings />
    </>
  ),
};
