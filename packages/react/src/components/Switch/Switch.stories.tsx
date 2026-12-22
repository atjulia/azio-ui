import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Fieldset, Legend } from '../Fieldset/Fieldset.js';
import { Label } from '../Label/Label.js';
import { Switch } from './Switch.js';

const meta = {
  title: 'Components/Switch',
  component: Switch,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Field orientation="horizontal">
      <Switch {...args} />
      <Label>Modo compacto</Label>
      <FieldDescription>Mostra mais itens por tela.</FieldDescription>
    </Field>
  ),
};

/** Configurações relacionadas, cada uma com efeito imediato. */
export const SettingsGroup: Story = {
  render: () => (
    <Fieldset>
      <Legend>Privacidade</Legend>
      <Field orientation="horizontal">
        <Switch defaultChecked />
        <Label>Perfil público</Label>
      </Field>
      <Field orientation="horizontal">
        <Switch />
        <Label>Mostrar quando estou on-line</Label>
      </Field>
      <Field orientation="horizontal" disabled>
        <Switch />
        <Label>Compartilhar localização</Label>
        <FieldDescription>Bloqueado pelo administrador.</FieldDescription>
      </Field>
      <Field orientation="horizontal" disabled>
        <Switch defaultChecked />
        <Label>Verificação em duas etapas</Label>
        <FieldDescription>Exigida pela organização.</FieldDescription>
      </Field>
    </Fieldset>
  ),
};

/** Como o efeito é imediato, o erro costuma ser uma falha ao salvar. */
export const Invalid: Story = {
  render: (args) => (
    <Field orientation="horizontal" invalid>
      <Switch {...args} />
      <Label>Modo compacto</Label>
      <FieldError>Não foi possível salvar. Tente de novo.</FieldError>
    </Field>
  ),
};
