# 0008 — Controles de escolha e grupos (Checkbox, Radio, Fieldset)

- Status: Aceita, revista em parte pelas ADRs [0039](0039-validacao-dos-campos.md) e
  [0040](0040-avisos-grupo-obrigatorio-e-resumo-automatico.md) (`Fieldset required`)
- Data: 2026-12-22

## Contexto

Checkbox e radio trazem dois casos que a ADR 0007 não cobria: o rótulo fica ao lado do controle, e
vários controles formam um grupo com nome, descrição e erro próprios.

## Decisão

1. **Inputs nativos estilizados** (`appearance: none`), sem recriar o controle com `role`. Teclado,
   envio, reset e validação do formulário vêm do navegador. Em `forced-colors`, a aparência nativa
   volta.

2. **`Field orientation="horizontal"`** resolve o rótulo ao lado. `Checkbox` e `Radio` continuam
   sendo só o controle, e a composição é a mesma dos campos de texto.

3. **`Fieldset` + `Legend`** agrupam controles, sobre `<fieldset>`/`<legend>`. `FieldDescription` e
   `FieldError` funcionam nos dois níveis: descrevem o contexto mais próximo. O contexto distingue
   `control` de `group`, para um controle solto no grupo não herdar o id do grupo.

4. **`RadioGroup` é um `Fieldset` com `role="radiogroup"`**, que aceita `aria-required` e
   `aria-invalid`. O `Radio` exige um `RadioGroup` e falha com erro claro fora dele.

5. **`Fieldset` não tem `required`.** HTML e ARIA não têm "grupo de checkboxes obrigatório". A regra
   "escolha ao menos uma" é da aplicação e aparece como descrição e erro do grupo.

6. **Eventos:** controles que são um elemento nativo usam o `onChange` nativo (`Input`, `Textarea`,
   `Checkbox`). O `RadioGroup` representa um valor que não pertence a um único elemento, por isso
   tem `value`/`defaultValue`/`onValueChange`. No modo não controlado, o estado fica no DOM.

7. **Código comum só depois do segundo consumidor:** `useFieldControl`, `useFieldState`,
   `text-control.css` e `choice-control.css` são internos, não exportados.

## Alternativas consideradas

- **`<Checkbox label="..." />` ou rótulo em `children`:** mais curto, mas cria uma segunda forma de
  rotular, diferente da do `Input`, e não resolve descrição e erro.
- **`CheckboxGroup` com array de valores:** adiado. O `Fieldset` cobre a acessibilidade, e o estado
  em array é simples na aplicação. Reavaliar se o uso real mostrar repetição.
- **Componente de terceiros (Radix, React Aria):** desnecessário aqui, porque o HTML nativo já
  entrega o comportamento.

## Consequências

- O `Legend` precisa ser o primeiro filho direto do grupo (regra do HTML).
- Novo token `color.border.accent`: no tema escuro, `bg.accent` sozinho não chega a 3:1 sobre a
  superfície, e a borda garante o contorno do controle marcado.
- O futuro `Switch` reaproveita `Field orientation="horizontal"`.
