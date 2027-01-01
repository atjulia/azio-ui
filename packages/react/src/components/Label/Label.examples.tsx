import { Field } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from './Label.js';

/** Dentro de um `Field`, a associação e o indicador de obrigatório são automáticos. Fora dele, use `htmlFor`. */
export function Standalone() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-2)' }}>
      <Label htmlFor="nome">Nome completo</Label>
      <Input id="nome" />
    </div>
  );
}

/** O `*` é só visual: o leitor de tela anuncia "obrigatório" pelo atributo `required`. */
export function RequiredInField() {
  return (
    <Field required>
      <Label>Nome completo</Label>
      <Input />
    </Field>
  );
}
