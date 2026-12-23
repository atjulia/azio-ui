import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Field, FieldError } from '../Field/Field.js';
import { Legend } from '../Fieldset/Fieldset.js';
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

export const Default: Story = {};

/**
 * Envie vazio: o foco vai para o resumo, e cada link leva ao campo. O resumo mostra os erros do
 * último envio; o erro de cada campo some assim que ele é corrigido.
 */
export const InForm: Story = {
  render: () => {
    function Example() {
      const [values, setValues] = useState({ nome: '', email: '', plano: '' });
      const [submission, setSubmission] = useState({
        count: 0,
        errors: [] as { fieldId: string; message: string }[],
      });

      const errors = [
        !values.nome.trim() && { fieldId: 'cadastro-nome', message: 'Informe o nome.' },
        !/^\S+@\S+\.\S+$/.test(values.email) && {
          fieldId: 'cadastro-email',
          message: 'Informe um e-mail válido, como nome@exemplo.com.',
        },
        !values.plano && { fieldId: 'cadastro-plano', message: 'Escolha um plano.' },
      ].filter((error) => error !== false);

      const errorOf = (fieldId: string) =>
        submission.count > 0
          ? errors.find((error) => error.fieldId === fieldId)?.message
          : undefined;
      const set = (name: keyof typeof values) => (value: string) =>
        setValues((current) => ({ ...current, [name]: value }));
      const total = submission.errors.length;

      return (
        <form
          noValidate
          style={{ display: 'grid', gap: 'var(--azio-space-5)', maxInlineSize: '26rem' }}
          onSubmit={(event) => {
            event.preventDefault();
            setSubmission(({ count }) => ({ count: count + 1, errors }));
          }}
        >
          <ErrorSummary
            title={`Corrija ${total} ${total === 1 ? 'campo' : 'campos'} para continuar`}
            errors={submission.errors}
            submitCount={submission.count}
          />
          <Field id="cadastro-nome" invalid={!!errorOf('cadastro-nome')} required>
            <Label>Nome</Label>
            <Input
              autoComplete="name"
              value={values.nome}
              onChange={(event) => set('nome')(event.target.value)}
            />
            <FieldError>{errorOf('cadastro-nome')}</FieldError>
          </Field>
          <Field id="cadastro-email" invalid={!!errorOf('cadastro-email')} required>
            <Label>E-mail</Label>
            <Input
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => set('email')(event.target.value)}
            />
            <FieldError>{errorOf('cadastro-email')}</FieldError>
          </Field>
          <RadioGroup
            id="cadastro-plano"
            value={values.plano || null}
            onValueChange={set('plano')}
            invalid={!!errorOf('cadastro-plano')}
            required
          >
            <Legend>Plano</Legend>
            <Field orientation="horizontal">
              <Radio value="mensal" />
              <Label>Mensal</Label>
            </Field>
            <Field orientation="horizontal">
              <Radio value="anual" />
              <Label>Anual</Label>
            </Field>
            <FieldError>{errorOf('cadastro-plano')}</FieldError>
          </RadioGroup>
          <Button type="submit" style={{ justifySelf: 'start' }}>
            Criar conta
          </Button>
        </form>
      );
    }
    return <Example />;
  },
};
