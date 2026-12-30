# 0007 — Composição de campos de formulário (Field, Label, Input)

- Status: Aceita, revista em parte pela [ADR 0039](0039-validacao-dos-campos.md)
- Data: 2026-12-22

## Contexto

Todo controle de formulário precisa das mesmas ligações de acessibilidade: rótulo associado
(`htmlFor`/`id`), descrição e erro referenciados (`aria-describedby`), estado inválido
(`aria-invalid`), obrigatório e desabilitado. Feitas à mão, essas ligações são a fonte mais comum
de bugs de acessibilidade em formulários. Esta decisão vale para os controles futuros (Textarea,
Select, Checkbox, RadioGroup...).

## Decisão

1. **Componentes compostos com exports nomeados:** `Field`, `Label`, `Input`, `FieldDescription`,
   `FieldError`. O `Field` cria um contexto; os filhos o leem.

   ```tsx
   <Field invalid={!!error} required>
     <Label>E-mail</Label>
     <Input type="email" />
     <FieldDescription>Usado para recuperar a senha.</FieldDescription>
     <FieldError>{error}</FieldError>
   </Field>
   ```

2. **`Label` e `Input` funcionam sozinhos.** Fora de um `Field` não há contexto, e eles se
   comportam como os elementos nativos (o Label usa `htmlFor`; o Input precisa de `aria-label`).
   Os futuros Checkbox e Select vão reaproveitar o mesmo `Label`.

3. **O estado fica no `Field`** (`invalid`, `required`, `disabled`, `id`). Props explícitas no
   controle têm precedência; `aria-describedby` do consumidor é **combinado**, não substituído.

4. **`aria-describedby` só referencia elementos presentes.** `FieldDescription` e `FieldError` se
   registram no Field ao montar (`useLayoutEffect`). Referenciar ids inexistentes é uma violação
   de ARIA.

5. **`FieldError` só aparece com `invalid`.** Ele pode ficar sempre no JSX, e o estado visual
   não diverge do estado acessível.

6. **Sem `aria-live` no erro.** Anunciar cada erro enquanto se digita gera ruído para quem usa
   leitor de tela. O erro é lido quando o campo recebe foco (via `aria-describedby`). Um resumo de
   erros no envio fica para um padrão de formulário futuro.

7. **O indicador `*` de obrigatório é `aria-hidden`.** O atributo `required` do controle já faz
   o leitor anunciar "obrigatório"; ler também o `*` seria redundante.

8. **`'use client'`** em todo módulo que usa hooks ou contexto, para funcionar com React Server
   Components (Next.js App Router). O build preserva a diretiva por arquivo.

## Alternativas consideradas

- **Notação de ponto (`Field.Label`, `Field.Error`):** é popular, mas acessar propriedades de um
  Client Component a partir de um Server Component não funciona no RSC, e o objeto agrupador
  atrapalha o tree-shaking. Exports nomeados não têm esses problemas.
- **Componente monolítico** (`<TextField label="..." description="..." error="..." />`): mais
  curto, mas cresce em props condicionais a cada necessidade (ícone no label, link na descrição,
  tooltip...) e não compõe com controles novos. Pode existir no futuro como atalho construído
  **sobre** a composição, se o uso real pedir.
- **Ids manuais pelo consumidor:** simples de implementar, mas transfere ao consumidor a parte
  mais fácil de errar.

## Consequências

- Todo controle novo lê o `useFieldContext()` e aplica `id`, `aria-describedby`, `aria-invalid`,
  `required` e `disabled` do mesmo jeito que o `Input`.
- `useFieldContext` não é exportado por enquanto. Exportar quando houver demanda real por
  controles customizados de terceiros integrados ao Field.
- Na renderização no servidor, o `aria-describedby` só aparece após a hidratação (o registro
  acontece no cliente). O rótulo, que é o mais importante, já vem no HTML.
