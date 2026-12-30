import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { Field, FieldError } from '../Field/Field.js';
import { Fieldset, Legend } from '../Fieldset/Fieldset.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Radio, RadioGroup } from '../RadioGroup/RadioGroup.js';
import { ErrorSummary } from './ErrorSummary.js';

const meta = {
  title: 'Components/ErrorSummary',
  component: ErrorSummary,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    title: 'Corrija 2 campos para continuar',
    errors: [
      { fieldId: 'nome', message: 'Informe o nome.' },
      { fieldId: 'email', message: 'Informe um e-mail válido.' },
    ],
    submitCount: 0,
  },
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Com a lista pronta, de uma biblioteca de formulários ou de uma validação própria: `errors` e `submitCount`. */
export const Default: Story = {};

const toTitle = (count: number) =>
  `Corrija ${count} ${count === 1 ? 'campo' : 'campos'} para continuar`;

/**
 * Sem `errors`, o resumo acha os erros sozinho: as mensagens de cada `FieldError`, na ordem da tela. Envie vazio: o
 * foco vai para o resumo, e cada link leva ao campo. A lista fica parada até o próximo envio; o erro de cada
 * campo some assim que ele é corrigido.
 */
export const InForm: Story = {
  render: () => (
    <form
      style={{ display: 'grid', gap: 'var(--azio-space-5)', maxInlineSize: '26rem' }}
      onSubmit={(event) => event.preventDefault()}
    >
      <ErrorSummary title={toTitle} />
      <Field required>
        <Label>Nome</Label>
        <Input name="nome" autoComplete="name" />
        <FieldError when="missing">Digite o nome.</FieldError>
      </Field>
      <Field required>
        <Label>E-mail</Label>
        <Input name="email" type="email" autoComplete="email" />
        <FieldError when="missing">Digite o e-mail.</FieldError>
        <FieldError when="invalid">Digite um e-mail completo, como nome@exemplo.com.</FieldError>
      </Field>
      <RadioGroup name="plano" required>
        <Legend>Plano</Legend>
        <Field orientation="horizontal">
          <Radio value="mensal" />
          <Label>Mensal</Label>
        </Field>
        <Field orientation="horizontal">
          <Radio value="anual" />
          <Label>Anual</Label>
        </Field>
        <FieldError when="missing">Escolha um plano.</FieldError>
      </RadioGroup>
      <Fieldset required>
        <Legend>Por onde avisar</Legend>
        {['E-mail', 'SMS'].map((channel) => (
          <Field key={channel} orientation="horizontal">
            <Checkbox name="canal" value={channel} />
            <Label>{channel}</Label>
          </Field>
        ))}
        <FieldError when="missing">Marque ao menos um canal.</FieldError>
      </Fieldset>
      <Button type="submit" style={{ justifySelf: 'start' }}>
        Criar conta
      </Button>
    </form>
  ),
};

/**
 * Um erro que só o servidor conhece: marque o campo com `invalid` e mude `submitCount` para o resumo ler a tela de
 * novo. Aqui, todo nome já está em uso.
 */
export const ServerError: Story = {
  render: function Render() {
    const [refused, setRefused] = useState<{ name: string; count: number }>();
    const [name, setName] = useState('azio');
    return (
      <form
        style={{ display: 'grid', gap: 'var(--azio-space-5)', maxInlineSize: '26rem' }}
        onSubmit={(event) => {
          event.preventDefault();
          setRefused({ name, count: (refused?.count ?? 0) + 1 });
        }}
      >
        <ErrorSummary title={toTitle} submitCount={refused?.count ?? 0} />
        <Field required invalid={refused?.name === name}>
          <Label>Nome do espaço</Label>
          <Input name="espaco" value={name} onChange={(event) => setName(event.target.value)} />
          <FieldError when="missing">Digite o nome do espaço.</FieldError>
          <FieldError>Esse nome já está em uso. Tente outro.</FieldError>
        </Field>
        <Button type="submit" style={{ justifySelf: 'start' }}>
          Criar espaço
        </Button>
      </form>
    );
  },
};
