import { Button } from '../Button/Button.js';
import { Field, FieldDescription, FieldError } from '../Field/Field.js';
import { Input } from '../Input/Input.js';
import { Label } from '../Label/Label.js';
import { NumberInput } from './NumberInput.js';

/**
 * Só entram números. Ao sair do campo, ele organiza o que foi digitado: `1234,5` vira `1.234,50`. O valor é
 * sempre um número, ou `null` quando não há um. O símbolo vem da moeda e do idioma.
 */
export function Default() {
  return (
    <Field>
      <Label>Preço</Label>
      <NumberInput locale="pt-BR" currency="BRL" defaultValue={1234.5} />
    </Field>
  );
}

/** Sem `currency`, só números inteiros. `decimals` diz quantas casas o campo aceita. */
export function Quantity() {
  return (
    <Field>
      <Label>Quantidade</Label>
      <NumberInput locale="pt-BR" defaultValue={12} />
    </Field>
  );
}

/** `unit` aceita as unidades que o navegador conhece, como `percent`, `kilogram`, `day` ou `kilometer`. */
export function Units() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      <Field>
        <Label>Desconto</Label>
        <NumberInput locale="pt-BR" unit="percent" decimals={1} max={100} defaultValue={12.5} />
      </Field>
      <Field>
        <Label>Peso</Label>
        <NumberInput locale="pt-BR" unit="kilogram" decimals={3} defaultValue={0.75} />
      </Field>
      <Field>
        <Label>Prazo</Label>
        <NumberInput locale="pt-BR" unit="day" defaultValue={30} />
      </Field>
    </div>
  );
}

/**
 * O navegador não envia o que não é um número nem o que passa de `min` e `max`. As mensagens são as mesmas
 * dos outros campos. Experimente `1,2,3` e `9000`.
 */
export function InForm() {
  return (
    <form
      onSubmit={(event) => event.preventDefault()}
      style={{ display: 'grid', gap: 'var(--azio-space-4)', justifyItems: 'start' }}
    >
      <Field required style={{ inlineSize: '100%' }}>
        <Label>Limite por compra</Label>
        <NumberInput locale="pt-BR" currency="BRL" min={1} max={5000} name="limite" />
        <FieldDescription>Vale para cada cartão.</FieldDescription>
        <FieldError when="missing">Digite o limite.</FieldError>
        <FieldError when="invalid">Digite um valor entre R$ 1,00 e R$ 5.000,00.</FieldError>
      </Field>
      <Button type="submit">Salvar limite</Button>
    </form>
  );
}

/** Com um `min` negativo, o campo aceita o sinal, e o celular abre o teclado completo. */
export function Negative() {
  return (
    <Field>
      <Label>Saldo inicial</Label>
      <NumberInput locale="pt-BR" currency="BRL" min={-10000} defaultValue={-250} />
    </Field>
  );
}

/** Os separadores, as casas e o lado do símbolo vêm do idioma e da moeda. */
export function Languages() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-4)' }}>
      {[
        ['pt-BR', 'USD', 'Dólar, em português'],
        ['en-US', 'USD', 'Dólar, em inglês'],
        ['de-DE', 'EUR', 'Euro, em alemão'],
        ['ja-JP', 'JPY', 'Iene, em japonês'],
      ].map(([locale, currency, label]) => (
        <Field key={label}>
          <Label>{label}</Label>
          <NumberInput locale={locale!} currency={currency!} defaultValue={12345} />
        </Field>
      ))}
    </div>
  );
}

/** Os mesmos tamanhos do `Input`. */
export function Sizes() {
  return (
    <div style={{ display: 'grid', gap: 'var(--azio-space-3)' }}>
      <NumberInput locale="pt-BR" currency="BRL" defaultValue={10} size="sm" aria-label="Pequeno" />
      <NumberInput locale="pt-BR" currency="BRL" defaultValue={10} size="md" aria-label="Médio" />
      <NumberInput locale="pt-BR" currency="BRL" defaultValue={10} size="lg" aria-label="Grande" />
      <NumberInput
        locale="pt-BR"
        currency="BRL"
        defaultValue={10}
        disabled
        aria-label="Desabilitado"
      />
    </div>
  );
}

/**
 * Um código não é um número: CPF, CEP, telefone ou cartão podem começar com zero e não têm milhar. Use um
 * `Input` com o teclado numérico.
 */
export function WhenNotToUse() {
  return (
    <Field>
      <Label>CEP</Label>
      <Input inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" />
    </Field>
  );
}
