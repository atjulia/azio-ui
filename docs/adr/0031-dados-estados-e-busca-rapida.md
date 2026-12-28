# 0031 — Dados, estados e busca rápida

- Status: Aceita
- Data: 2026-12-28

## Contexto

A fase 3 traz as peças que mostram dados e situações: etiquetas, filtros, progresso, listas, números, telas
vazias, carregamento, busca rápida e carrossel.

## Decisão

1. **`Badge` também é a etiqueta de assunto.** `variant` diz a situação; `color`, o assunto. Um substitui o outro.
   Não há um componente `Tag`. Do mesmo modo, `Alert` já é o aviso dentro da página: não há `Callout`.
2. **`FilterChip` é um botão com `aria-pressed`,** porque o filtro age na hora. Para uma única escolha, continua o
   `RadioGroup variant="chip"`.
3. **`ProgressBar` e `ProgressRing` exigem `valueText`.** As cores da barra não têm 3:1 sobre o trilho em todos os
   casos; o valor em texto é o que informa. Na barra ele é sempre visível. No anel, o centro é livre.
4. **`CheckCircle` é um `checkbox` nativo com `aria-label`.** Bloqueado usa `aria-disabled`, e não `disabled`, para o
   teclado chegar nele e a pessoa descobrir o motivo. O cadeado evita depender só da cor.
5. **`List` e `ListRow` usam o mesmo link que cobre o cartão** (ADR 0030), agora em `utils/Cover.tsx`. Os dados descem
   conforme a largura da linha, e não da tela.
6. **`StatStrip` é uma `<dl>`** e vira 2 por 2 conforme a própria largura.
7. **`ErrorState` é separado de `EmptyState`:** é anunciado ao aparecer e exige o botão de tentar de novo.
8. **`Skeleton` é ignorado pelo leitor de tela.** `aria-busy` e o aviso são da aplicação, uma vez por região.
9. **`CommandPalette` é nosso, sem biblioteca:** o `Dialog` cuida de foco, Esc e fundo inerte; o campo é um
   `combobox` com `aria-activedescendant` sobre um `listbox` com grupos. A lista está sempre aberta, então não há
   posicionamento nem abertura, que são a parte difícil de um combobox. A busca exige todas as palavras, sem
   diferenciar acentos. Com `onQueryChange`, quem busca é a aplicação.
10. **`Carousel` é rolagem nativa,** com botões só onde há mouse. Nunca anda sozinho. A borda
    esmaecida mostra que há mais.
11. **`Kbd`** existe porque a busca mostra teclas.
12. **O degradê do `Card` é opcional (`gradient`).** `color` sozinho só pinta as peças de dentro, como `IconTile`.

## Alternativas consideradas

- **`cmdk` ou Base UI na busca:** dependência para um caso que o `Dialog` já resolve em boa parte. Um `Combobox` de
  formulário é outro problema e continua exigindo essa conversa.
- **Setas do carrossel mudando o foco de item em item:** esconde da tecla Tab links e botões comuns.

## Consequências

- O atalho ⌘K é ouvido na página inteira. Com duas buscas na tela, uma precisa de `hotkey={false}`.
- A busca não ordena por relevância nem renderiza só o que está visível: serve para centenas de itens, não milhares.
- `StatStrip` e `Carousel` têm largura mínima de 240 px, porque um contêiner não cresce com o conteúdo.
