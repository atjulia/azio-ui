import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Fieldset, Legend } from './Fieldset.js';

const meta = {
  title: 'Components/Fieldset',
  component: Fieldset,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { invalid: false, disabled: false },
} satisfies Meta<typeof Fieldset>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CheckboxGroup: Story = {
  args: { invalid: true },
  render: (args) => (
    <Fieldset {...args}>
      <Legend>Notificações</Legend>
      {['E-mail', 'SMS', 'Push'].map((channel) => (
        <Field key={channel} orientation="horizontal">
          <Checkbox name="canal" value={channel} />
          <Label>{channel}</Label>
        </Field>
      ))}
      <FieldDescription>Você pode mudar depois.</FieldDescription>
      <FieldError>Escolha ao menos um canal.</FieldError>
    </Fieldset>
  ),
};

/**
 * Com `required`, é preciso marcar ao menos uma opção. O navegador não envia sem isso, e a mensagem some ao marcar.
 * O leitor de tela não anuncia que um grupo é obrigatório: diga no título ou em uma `FieldDescription`.
 */
export const AtLeastOne: Story = {
  render: () => (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Fieldset required>
        <Legend>Por onde avisar</Legend>
        {['E-mail', 'SMS', 'Push'].map((channel) => (
          <Field key={channel} orientation="horizontal">
            <Checkbox name="canal" value={channel} />
            <Label>{channel}</Label>
          </Field>
        ))}
        <FieldDescription>Escolha ao menos um.</FieldDescription>
        <FieldError when="missing">Marque ao menos um canal.</FieldError>
      </Fieldset>
      <Button type="submit">Salvar avisos</Button>
    </form>
  ),
};

export const TextFields: Story = {
  render: (args) => (
    <Fieldset {...args} style={{ maxInlineSize: '22rem' }}>
      <Legend>Endereço</Legend>
      <Field>
        <Label>Rua</Label>
        <Input autoComplete="address-line1" />
      </Field>
      <Field>
        <Label>Cidade</Label>
        <Input autoComplete="address-level2" />
      </Field>
    </Fieldset>
  ),
};
