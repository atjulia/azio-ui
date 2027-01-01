import { useState } from 'react';
import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Fieldset, Legend } from '../Fieldset/Fieldset.js';
import { Label } from '../Label/Label.js';
import { Checkbox } from './Checkbox.js';

export function Default() {
  return (
    <Field orientation="horizontal">
      <Checkbox />
      <Label>Receber novidades</Label>
      <FieldDescription>No máximo um e-mail por semana.</FieldDescription>
    </Field>
  );
}

export function Invalid() {
  return (
    <Field orientation="horizontal" invalid required>
      <Checkbox />
      <Label>Aceito os termos de uso</Label>
      <FieldError>Aceite os termos para continuar.</FieldError>
    </Field>
  );
}

/** Obrigatório: enviar sem marcar mostra o erro, que some ao marcar. */
export function Required() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field orientation="horizontal" required>
        <Checkbox name="termos" />
        <Label>Aceito os termos de uso</Label>
        <FieldError when="missing">Aceite os termos para continuar.</FieldError>
      </Field>
      <Button type="submit">Continuar</Button>
    </form>
  );
}

export function Disabled() {
  return (
    <Fieldset disabled>
      <Legend>Preferências</Legend>
      <Field orientation="horizontal">
        <Checkbox />
        <Label>Desmarcado</Label>
      </Field>
      <Field orientation="horizontal">
        <Checkbox defaultChecked />
        <Label>Marcado</Label>
      </Field>
    </Fieldset>
  );
}

const channels = ['E-mail', 'SMS', 'Push'];

function SelectAllExample() {
  const [selected, setSelected] = useState(['E-mail']);
  return (
    <Fieldset>
      <Legend>Notificações</Legend>
      <Field orientation="horizontal">
        <Checkbox
          checked={selected.length === channels.length}
          indeterminate={selected.length > 0 && selected.length < channels.length}
          onChange={(event) => setSelected(event.target.checked ? channels : [])}
        />
        <Label>Todas</Label>
      </Field>
      {channels.map((channel) => (
        <Field
          key={channel}
          orientation="horizontal"
          style={{ marginInlineStart: 'var(--azio-space-6)' }}
        >
          <Checkbox
            checked={selected.includes(channel)}
            onChange={(event) =>
              setSelected((prev) =>
                event.target.checked ? [...prev, channel] : prev.filter((c) => c !== channel),
              )
            }
          />
          <Label>{channel}</Label>
        </Field>
      ))}
    </Fieldset>
  );
}

/** `indeterminate` mostra a seleção parcial; o cálculo fica com a aplicação. */
export function SelectAll() {
  return <SelectAllExample />;
}
