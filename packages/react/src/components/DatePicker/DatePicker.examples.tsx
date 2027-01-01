import { Button } from '../Button/Button.js';
import { Field, FieldError } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { DatePicker } from './DatePicker.js';

/**
 * A data pode ser digitada ou escolhida no calendário. Ao digitar, só entram números, e as barras aparecem
 * sozinhas. Experimente `40000000` e saia do campo. O valor é sempre um texto `AAAA-MM-DD`, sem hora nem
 * fuso, então o dia não muda sozinho.
 */
export function Default() {
  return (
    <Field>
      <Label>Data de entrega</Label>
      <DatePicker
        locale="pt-BR"
        openLabel="Escolher uma data"
        previousLabel="Mês anterior"
        nextLabel="Próximo mês"
        invalidMessage="Digite uma data válida."
      />
    </Field>
  );
}

/** Texto de ajuda embaixo do campo, quando ele acrescenta algo que o rótulo e o formato não dizem. */
export function Description() {
  return (
    <Field>
      <Label>Data de entrega</Label>
      <DatePicker
        locale="pt-BR"
        openLabel="Escolher uma data"
        previousLabel="Mês anterior"
        nextLabel="Próximo mês"
        invalidMessage="Digite uma data válida."
        description="Entregamos em até dois dias úteis depois dela."
      />
    </Field>
  );
}

const isWeekend = (day: string) => [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

/**
 * Dias fora do período ou recusados não podem ser escolhidos no calendário. Se forem digitados, aparece a
 * `unavailableMessage`, que diz quais valem. Experimente `25122027`.
 */
export function UnavailableDays() {
  return (
    <Field>
      <Label>Data de entrega</Label>
      <DatePicker
        locale="pt-BR"
        openLabel="Escolher uma data"
        previousLabel="Mês anterior"
        nextLabel="Próximo mês"
        invalidMessage="Digite uma data válida."
        defaultValue="2026-12-23"
        min="2026-12-08"
        max="2027-02-26"
        isDateDisabled={isWeekend}
        unavailableMessage="Escolha um dia útil entre 08/12/2026 e 26/02/2027."
      />
    </Field>
  );
}

/**
 * Em um formulário, o navegador não envia uma data inválida nem um campo obrigatório vazio. A mensagem do
 * vazio é um `FieldError` com `when="missing"`. Com `noValidate`, use `form.checkValidity()` antes de enviar.
 */
export function InForm() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field required style={{ inlineSize: '100%' }}>
        <Label>Data de entrega</Label>
        <DatePicker
          locale="pt-BR"
          openLabel="Escolher uma data"
          previousLabel="Mês anterior"
          nextLabel="Próximo mês"
          invalidMessage="Digite uma data válida."
          min="2026-12-08"
          unavailableMessage="A entrega é possível a partir de 08/12/2026."
          name="delivery"
        />
        <FieldError when="missing">Digite ou escolha a data de entrega.</FieldError>
      </Field>
      <Button type="submit">Agendar entrega</Button>
    </form>
  );
}

/** O formato do placeholder e a ordem da digitação vêm do idioma. `placeholder` troca o texto. */
export function Languages() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      {['pt-BR', 'en-US', 'de-DE', 'sv-SE'].map((locale) => (
        <DatePicker
          openLabel="Escolher uma data"
          previousLabel="Mês anterior"
          nextLabel="Próximo mês"
          invalidMessage="Digite uma data válida."
          key={locale}
          locale={locale}
          aria-label={`Data em ${locale}`}
        />
      ))}
    </div>
  );
}

/**
 * Quando não usar: para uma data que a pessoa sabe de cor, como a de nascimento, o calendário não ajuda, e
 * um campo de texto basta. Se o formato do navegador não for um problema, `Input type="date"` abre o seletor
 * do sistema no celular.
 */
export function WhenNotToUse() {
  return (
    <Field>
      <Label>Data de nascimento</Label>
      <Input inputMode="numeric" autoComplete="bday" placeholder="dd/mm/aaaa" />
    </Field>
  );
}
