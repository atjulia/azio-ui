import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Label } from '../Label/Label.js';
import { Select } from './Select.js';

/** Opcional: o texto provisório continua na lista, para desfazer a escolha. */
export function Default() {
  return (
    <Field style={{ maxInlineSize: '22rem' }}>
      <Label>Estado</Label>
      <Select placeholder="Selecione">
        <option value="pr">Paraná</option>
        <option value="rs">Rio Grande do Sul</option>
        <option value="sc">Santa Catarina</option>
        <option value="sp">São Paulo</option>
      </Select>
      <FieldDescription>Onde a empresa está registrada.</FieldDescription>
    </Field>
  );
}

export function Invalid() {
  return (
    <Field invalid required style={{ maxInlineSize: '22rem' }}>
      <Label>Estado</Label>
      <Select placeholder="Selecione">
        <option value="pr">Paraná</option>
        <option value="rs">Rio Grande do Sul</option>
        <option value="sc">Santa Catarina</option>
        <option value="sp">São Paulo</option>
      </Select>
      <FieldError>Escolha o estado.</FieldError>
    </Field>
  );
}

export function Disabled() {
  return (
    <Field style={{ maxInlineSize: '22rem' }}>
      <Label>Estado</Label>
      <Select placeholder="Selecione" disabled defaultValue="sc">
        <option value="pr">Paraná</option>
        <option value="rs">Rio Grande do Sul</option>
        <option value="sc">Santa Catarina</option>
        <option value="sp">São Paulo</option>
      </Select>
      <FieldDescription>Onde a empresa está registrada.</FieldDescription>
    </Field>
  );
}

/** Listas longas ficam mais fáceis de percorrer com `<optgroup>`. */
export function Grouped() {
  return (
    <Field style={{ maxInlineSize: '22rem' }}>
      <Label>Estado</Label>
      <Select placeholder="Selecione">
        <optgroup label="Sul">
          <option value="pr">Paraná</option>
          <option value="rs">Rio Grande do Sul</option>
          <option value="sc">Santa Catarina</option>
        </optgroup>
        <optgroup label="Sudeste">
          <option value="mg">Minas Gerais</option>
          <option value="sp">São Paulo</option>
        </optgroup>
      </Select>
      <FieldDescription>Onde a empresa está registrada.</FieldDescription>
    </Field>
  );
}

/** Mesmas alturas do Button e do Input. */
export function SizesWithButton() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)', inlineSize: '24rem' }}>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <div key={size} style={{ display: 'flex', gap: 'var(--azio-space-2)' }}>
          <Select placeholder="Selecione" size={size} aria-label={`Estado ${size}`}>
            <option value="pr">Paraná</option>
            <option value="rs">Rio Grande do Sul</option>
            <option value="sc">Santa Catarina</option>
            <option value="sp">São Paulo</option>
          </Select>
          <Button size={size} variant="secondary">
            Filtrar
          </Button>
        </div>
      ))}
    </div>
  );
}
