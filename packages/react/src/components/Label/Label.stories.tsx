import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from './Label.js';

/**
 * Rótulo de controle de formulário. Dentro de um `Field`, a associação e o indicador de
 * obrigatório são automáticos; fora dele, use `htmlFor`.
 */
const meta = {
  title: 'Components/Label',
  component: Label,
  tags: ['autodocs'],
  args: { children: 'Nome completo' },
} satisfies Meta<typeof Label>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standalone: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 'var(--azio-space-2)' }}>
      <Label {...args} htmlFor="nome" />
      <Input id="nome" />
    </div>
  ),
};

/** O `*` é só visual: o leitor de tela anuncia "obrigatório" pelo atributo `required`. */
export const RequiredInField: Story = {
  render: (args) => (
    <Field required>
      <Label {...args} />
      <Input />
    </Field>
  ),
};
