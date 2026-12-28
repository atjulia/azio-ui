# 0029 — Escolhas em cartões e etiquetas, campos com ícone e links

- Status: Aceita
- Data: 2026-12-28

## Contexto

Entrar e criar conta pede campo com botão no fim, escolha em etiquetas, alternância entre duas visões, link e
botão só com ícone.

## Decisão

1. **Uma escolha única é sempre `RadioGroup`.** Cartões, etiquetas e controle segmentado são `variant`, não
   componentes: teclado, formulário e leitor de tela são os do radio nativo em todos.
2. **`InputGroup` compõe ícone, `Input` e `IconButton`.** A borda e os estados continuam sendo do `Input`.
3. **`IconButton` exige `label`,** no tipo.
4. **`Link` recebe `render`** para o link do roteador. É a exceção à regra da ADR 0004 sobre polimorfismo:
   sem ele, toda aplicação com roteador teria de recriar o estilo.
5. **`Textarea` cresce com `field-sizing`,** sem JavaScript. Sem suporte, mantém a altura e rola.

## Alternativas consideradas

- **`SegmentedControl` e `ChoiceGroup` separados:** duas APIs para o mesmo comportamento.
- **`startIcon` e `endButton` no `Input`:** cada combinação nova pediria outra prop.
- **Componente `Icon`:** qualquer SVG já funciona, e a ADR 0023 deixa os ícones com a aplicação.

## Consequências

- No `InputGroup`, cabe um ícone no começo e um `IconButton` no fim.
- Em cartões, um link dentro da descrição não recebe o clique: o cartão inteiro escolhe a opção.
