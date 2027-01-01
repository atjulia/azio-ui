import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Fieldset, Legend } from '../Fieldset/Fieldset.js';
import { Label } from '../Label/Label.js';
import { Switch } from './Switch.js';

export function Default() {
  return (
    <Field orientation="horizontal">
      <Switch />
      <Label>Modo compacto</Label>
      <FieldDescription>Mostra mais itens por tela.</FieldDescription>
    </Field>
  );
}

/** Configurações relacionadas, cada uma com efeito imediato. */
export function SettingsGroup() {
  return (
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
  );
}

/** Como o efeito é imediato, o erro costuma ser uma falha ao salvar. */
export function Invalid() {
  return (
    <Field orientation="horizontal" invalid>
      <Switch />
      <Label>Modo compacto</Label>
      <FieldError>Não foi possível salvar. Tente de novo.</FieldError>
    </Field>
  );
}
