import { zodResolver } from '@hookform/resolvers/zod';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '../Button/Button.js';
import { Checkbox } from '../Checkbox/Checkbox.js';
import { DatePicker } from '../DatePicker/DatePicker.js';
import { ErrorSummary } from '../ErrorSummary/ErrorSummary.js';
import { Legend } from '../Fieldset/Fieldset.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { NumberInput } from '../NumberInput/NumberInput.js';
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

const schema = z
  .object({
    nome: z.string().min(1, 'Digite o nome da viagem.'),
    // O campo vazio é `null`, e só um número passa.
    limite: z.number().nullable().pipe(z.number('Digite um valor, como 1.500,00.')),
    ida: z.iso.date('Escolha o dia da ida.'),
    volta: z.iso.date('Escolha o dia da volta.'),
  })
  .refine(({ ida, volta }) => ida <= volta, {
    path: ['volta'],
    error: 'A volta precisa ser no mesmo dia da ida ou depois.',
  });

const dates = {
  locale: 'pt-BR',
  openLabel: 'Escolher no calendário',
  previousLabel: 'Mês anterior',
  nextLabel: 'Próximo mês',
  invalidMessage: 'Digite uma data que existe, como 31/12/2026.',
};

/**
 * As regras ficam em um esquema do Zod, e o react-hook-form liga cada campo a ele. Nenhum dos dois vem com o Azio.
 *
 * - `noValidate` no `<form>`: quem verifica é o esquema, e o `FieldError` fica sem `when`.
 * - `register` nos campos nativos. Nos que têm `onValueChange`, como `NumberInput` e `DatePicker`, `Controller`.
 * - Com o `ErrorSummary`, passe o `submitCount` e desligue o `shouldFocusError`, para o foco ir para o resumo.
 */
export const FormLibrary: Story = {
  parameters: { layout: 'padded' },
  render: function Render() {
    const { register, control, handleSubmit, formState } = useForm({
      resolver: zodResolver(schema),
      defaultValues: { nome: '', limite: null, ida: '', volta: '' },
      shouldFocusError: false,
    });
    const { errors, submitCount, isSubmitSuccessful } = formState;
    return (
      <form
        noValidate
        style={{ display: 'grid', gap: 'var(--azio-space-5)', maxInlineSize: '26rem' }}
        onSubmit={(event) => void handleSubmit(() => {})(event)}
      >
        <ErrorSummary
          title={(count) => `Corrija ${count} ${count === 1 ? 'campo' : 'campos'} para continuar`}
          submitCount={submitCount}
        />
        <Field required invalid={Boolean(errors.nome)}>
          <Label>Nome da viagem</Label>
          <Input {...register('nome')} />
          <FieldError>{errors.nome?.message}</FieldError>
        </Field>
        <Field required invalid={Boolean(errors.limite)}>
          <Label>Limite de gastos</Label>
          <Controller
            name="limite"
            control={control}
            render={({ field }) => (
              <NumberInput
                locale="pt-BR"
                currency="BRL"
                {...field}
                onValueChange={field.onChange}
              />
            )}
          />
          <FieldError>{errors.limite?.message}</FieldError>
        </Field>
        <Field required invalid={Boolean(errors.ida)}>
          <Label>Ida</Label>
          <Controller
            name="ida"
            control={control}
            render={({ field }) => (
              <DatePicker {...dates} {...field} onValueChange={field.onChange} />
            )}
          />
          <FieldError>{errors.ida?.message}</FieldError>
        </Field>
        <Field required invalid={Boolean(errors.volta)}>
          <Label>Volta</Label>
          <Controller
            name="volta"
            control={control}
            render={({ field }) => (
              <DatePicker {...dates} {...field} onValueChange={field.onChange} />
            )}
          />
          <FieldError>{errors.volta?.message}</FieldError>
        </Field>
        <Button type="submit" style={{ justifySelf: 'start' }}>
          Salvar viagem
        </Button>
        <p role="status" style={{ margin: 0 }}>
          {isSubmitSuccessful && 'Viagem salva.'}
        </p>
      </form>
    );
  },
};
