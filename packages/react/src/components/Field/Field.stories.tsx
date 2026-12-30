import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { DatePicker } from '../DatePicker/DatePicker.js';
import { Legend } from '../Fieldset/Fieldset.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { Radio, RadioGroup } from '../RadioGroup/RadioGroup.js';
import { Select } from '../Select/Select.js';
import { Field, FieldDescription, FieldError } from './Field.js';

/**
 * `Field` compõe `Label`, um controle (`Input`), `FieldDescription` e `FieldError`, e faz
 * as ligações de acessibilidade sozinho: `htmlFor`, `aria-describedby`, `aria-invalid`,
 * `required` e `disabled`.
 */
const meta = {
  title: 'Components/Field',
  component: Field,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    invalid: false,
    required: false,
    disabled: false,
  },
  render: (args) => (
    <div style={{ maxInlineSize: '22rem' }}>
      <Field {...args}>
        <Label>E-mail</Label>
        <Input type="email" placeholder="nome@exemplo.com" />
        <FieldDescription>Usado para recuperar a senha.</FieldDescription>
        <FieldError>Informe um e-mail válido.</FieldError>
      </Field>
    </div>
  ),
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Required: Story = {
  args: { required: true },
};

/** Sem `when`, o `FieldError` segue o `invalid` do `Field`. Ele pode ficar sempre no JSX. */
export const Invalid: Story = {
  args: { invalid: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/**
 * O navegador já sabe verificar `required`, `type="email"`, `minLength`, `max` ou `pattern`. Um
 * `FieldError` com `when` diz o que mostrar em cada caso, no lugar do balão do navegador: `missing` para
 * o campo obrigatório vazio, `invalid` para o resto.
 *
 * O erro aparece ao enviar ou ao sair de um campo com algo errado, e some assim que é corrigido. Um
 * campo vazio não acusa nada só porque alguém passou por ele. Nenhum estado na aplicação.
 */
export const Validation: Story = {
  render: () => (
    <form
      style={{ display: 'grid', gap: 'var(--azio-space-5)', maxInlineSize: '22rem' }}
      onSubmit={(event) => event.preventDefault()}
    >
      <Field required>
        <Label>Nome</Label>
        <Input name="nome" autoComplete="name" minLength={3} />
        <FieldError when="missing">Digite o seu nome.</FieldError>
        <FieldError when="invalid">Use ao menos 3 letras.</FieldError>
      </Field>
      <Field required>
        <Label>E-mail</Label>
        <Input name="email" type="email" autoComplete="email" />
        <FieldDescription>Usado para recuperar a senha.</FieldDescription>
        <FieldError when="missing">Digite o seu e-mail.</FieldError>
        <FieldError when="invalid">Digite um e-mail completo, como nome@exemplo.com.</FieldError>
      </Field>
      <Field required>
        <Label>Estado</Label>
        <Select name="estado" placeholder="Escolha um estado" defaultValue="">
          <option value="pr">Paraná</option>
          <option value="rs">Rio Grande do Sul</option>
          <option value="sc">Santa Catarina</option>
        </Select>
        <FieldError when="missing">Escolha o estado.</FieldError>
      </Field>
      <Field required>
        <Label>Data de início</Label>
        <DatePicker
          name="inicio"
          locale="pt-BR"
          openLabel="Escolher uma data"
          previousLabel="Mês anterior"
          nextLabel="Próximo mês"
          invalidMessage="Digite uma data válida."
        />
        <FieldError when="missing">Digite ou escolha a data.</FieldError>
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
      <Field orientation="horizontal" required>
        <Checkbox name="termos" />
        <Label>Aceito os termos de uso</Label>
        <FieldError when="missing">Aceite os termos para continuar.</FieldError>
      </Field>
      <div style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
        <Button type="submit">Criar conta</Button>
        <Button type="reset" variant="secondary">
          Limpar
        </Button>
      </div>
    </form>
  ),
};

/**
 * O que só a aplicação sabe, como um nome já em uso, continua com `invalid` e um `FieldError` sem `when`.
 * Os dois convivem, com uma mensagem por vez. Experimente `ana`.
 */
export const ApplicationRule: Story = {
  render: () => {
    function Example() {
      const [taken, setTaken] = useState('');

      return (
        <form
          style={{ display: 'grid', gap: 'var(--azio-space-4)', maxInlineSize: '22rem' }}
          onSubmit={(event) => {
            event.preventDefault();
            const user = String(new FormData(event.currentTarget).get('usuario'));
            setTaken(user === 'ana' ? user : '');
          }}
        >
          <Field invalid={taken !== ''} required>
            <Label>Nome de usuário</Label>
            <Input name="usuario" autoComplete="username" onChange={() => setTaken('')} />
            <FieldError when="missing">Escolha um nome de usuário.</FieldError>
            <FieldError>Este nome já está em uso. Escolha outro.</FieldError>
          </Field>
          <Button type="submit" style={{ justifySelf: 'start' }}>
            Continuar
          </Button>
        </form>
      );
    }
    return <Example />;
  },
};
