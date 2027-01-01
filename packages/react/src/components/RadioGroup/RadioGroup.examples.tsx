import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Legend } from '../Fieldset/Fieldset.js';
import { Label } from '../Label/Label.js';
import { Radio, RadioGroup } from './RadioGroup.js';

export function Default() {
  return (
    <RadioGroup defaultValue="mensal">
      <Legend>Plano</Legend>
      <Field orientation="horizontal">
        <Radio value="mensal" />
        <Label>Mensal</Label>
        <FieldDescription>Cancele quando quiser.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Radio value="anual" />
        <Label>Anual</Label>
        <FieldDescription>Dois meses grátis.</FieldDescription>
      </Field>
      <FieldError>Escolha um plano para continuar.</FieldError>
    </RadioGroup>
  );
}

export function Invalid() {
  return (
    <RadioGroup invalid required>
      <Legend>Plano</Legend>
      <Field orientation="horizontal">
        <Radio value="mensal" />
        <Label>Mensal</Label>
        <FieldDescription>Cancele quando quiser.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Radio value="anual" />
        <Label>Anual</Label>
        <FieldDescription>Dois meses grátis.</FieldDescription>
      </Field>
      <FieldError>Escolha um plano para continuar.</FieldError>
    </RadioGroup>
  );
}

export function Disabled() {
  return (
    <RadioGroup disabled defaultValue="anual">
      <Legend>Plano</Legend>
      <Field orientation="horizontal">
        <Radio value="mensal" />
        <Label>Mensal</Label>
        <FieldDescription>Cancele quando quiser.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Radio value="anual" />
        <Label>Anual</Label>
        <FieldDescription>Dois meses grátis.</FieldDescription>
      </Field>
      <FieldError>Escolha um plano para continuar.</FieldError>
    </RadioGroup>
  );
}

/** Opções com descrição: o cartão inteiro é clicável. */
export function Cards() {
  return (
    <RadioGroup variant="card" defaultValue="mensal">
      <Legend>Plano</Legend>
      <Field orientation="horizontal">
        <Radio value="mensal" />
        <Label>Mensal</Label>
        <FieldDescription>Cancele quando quiser.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <Radio value="anual" />
        <Label>Anual</Label>
        <FieldDescription>Dois meses grátis.</FieldDescription>
      </Field>
      <FieldError>Escolha um plano para continuar.</FieldError>
    </RadioGroup>
  );
}

const options = (names: string[]) =>
  names.map((name) => (
    <Field key={name}>
      <Radio value={name} />
      <Label>{name}</Label>
    </Field>
  ));

/** Opções curtas, que passam para a linha de baixo quando não cabem. */
export function Chips() {
  return (
    <RadioGroup variant="chip" defaultValue="Estudos">
      <Legend>Assunto</Legend>
      {options(['Saúde', 'Estudos', 'Viagem', 'Finanças', 'Projeto pessoal'])}
    </RadioGroup>
  );
}

/** De 2 a 4 opções curtas. Sem `Legend`, passe `aria-label`. */
export function Segmented() {
  return (
    <RadioGroup
      variant="segmented"
      defaultValue="Lista"
      aria-label="Visualização"
      style={{ maxInlineSize: '20rem' }}
    >
      {options(['Lista', 'Quadro', 'Linha do tempo'])}
    </RadioGroup>
  );
}
