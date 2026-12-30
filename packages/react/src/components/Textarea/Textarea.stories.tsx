import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../Button/Button.js';
import { Field, FieldCounter, FieldDescription, FieldError } from '../Field/index.js';
import { Label } from '../Label/Label.js';
import { Textarea } from './Textarea.js';

const meta = {
  title: 'Components/Textarea',
  component: Textarea,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { rows: 3 },
  render: (args) => (
    <Field invalid={args.invalid} disabled={args.disabled} style={{ maxInlineSize: '22rem' }}>
      <Label>Mensagem</Label>
      <Textarea rows={args.rows} placeholder="Como podemos ajudar?" />
      <FieldDescription>Respondemos em até um dia útil.</FieldDescription>
      <FieldError>Escreva uma mensagem.</FieldError>
    </Field>
  ),
} satisfies Meta<typeof Textarea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/**
 * O contador deixa passar do limite, para um texto colado não ser cortado sem aviso, e o navegador não envia até
 * caber. O leitor de tela lê quantos faltam ao chegar no campo e, perto do fim, depois de uma pausa na digitação.
 */
export const Counter: Story = {
  render: (args) => (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', maxInlineSize: '22rem' }}
    >
      <Field required>
        <Label>Mensagem</Label>
        <Textarea
          rows={args.rows}
          name="mensagem"
          defaultValue="O pedido chegou hoje, mas veio com um item a menos."
        />
        <FieldCounter
          max={60}
          message={(left) =>
            left < 0 ? `${-left} caracteres a mais` : `Faltam ${left} caracteres para o limite`
          }
        />
        <FieldError when="missing">Escreva uma mensagem.</FieldError>
        <FieldError when="invalid">Use até 60 caracteres.</FieldError>
      </Field>
      <Button type="submit" style={{ justifySelf: 'start' }}>
        Enviar mensagem
      </Button>
    </form>
  ),
};

export const Invalid: Story = { args: { invalid: true } };
export const Disabled: Story = { args: { disabled: true } };
