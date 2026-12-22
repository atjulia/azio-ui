import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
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

/** O `FieldError` só aparece com `invalid`; ele pode ficar sempre no JSX. */
export const Invalid: Story = {
  args: { invalid: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

/** Validação no envio: o erro aparece depois da primeira tentativa e some ao corrigir. */
export const ValidationOnSubmit: Story = {
  render: () => {
    function Example() {
      const [email, setEmail] = useState('');
      const [submitted, setSubmitted] = useState(false);
      const invalid = submitted && !/^\S+@\S+\.\S+$/.test(email);

      return (
        <form
          noValidate
          style={{ display: 'grid', gap: 'var(--azio-space-4)', maxInlineSize: '22rem' }}
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <Field invalid={invalid} required>
            <Label>E-mail</Label>
            <Input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
            />
            <FieldError>Informe um e-mail válido, como nome@exemplo.com.</FieldError>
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
