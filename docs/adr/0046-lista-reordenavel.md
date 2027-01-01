# 0046 — Lista reordenável

- Status: Aceita, completada pela [ADR 0047](0047-listas-que-trocam-itens.md): itens entre listas
- Data: 2026-12-30

## Contexto

O `List` mostra itens em uma ordem fixa. Quando a ordem é uma escolha da pessoa, como prioridades ou uma fila, falta mover
um item, e o WCAG 2.5.7 exige um caminho sem arrastar. O `Kanban` já resolve isso entre colunas (ADR 0025).

## Decisão

1. **`SortableList` é um componente à parte.** O `List` continua sem JavaScript no navegador, e quem não reordena não carrega
   o menu nem o arrasto.
2. **Segue o `Kanban`:** arrastar nativo, um botão que é alça e menu, dados em vez de composição, só controlado, foco que
   acompanha o item e anúncio em `role="status"`. O que os dois têm em comum fica em `utils/useReorder.ts`,
   `utils/MoveTrigger.tsx` e `styles/reorder.css`.
3. **`renderItem` devolve um `SortableListRow`**, que aceita as mesmas props e peças do `ListRow`. A linha pode ficar dentro
   de um componente da aplicação. Outro elemento no lugar gera um aviso.
4. **O menu também leva ao início e ao fim.** Em uma lista longa, subir uma posição por vez cansa.
5. **A linha inteira pode ser arrastada, mesmo coberta por um link.** Por padrão, o navegador arrastaria o link.
6. **Com um só item, não há alça.**

## Alternativas consideradas

- **Uma prop no `ListRow`:** obrigaria o `List` a usar `'use client'`, e a prop `render` do `ListRowLink` deixaria de funcionar
  em Server Components.
- **Atalho como Alt e setas na alça:** mais rápido para quem conhece, mas invisível, e conflita com atalhos de sistemas e
  leitores de tela. O menu mostra o que é possível. Pode ser somado depois.
- **Biblioteca de arrastar:** os motivos da ADR 0025 continuam valendo.

## Consequências

- No toque, arrastar depende de o sistema aceitar o toque longo. O menu funciona sempre.
- Não é possível selecionar o texto da linha com o mouse, como no cartão do `Kanban`.
- Arrastar entre duas listas ficou de fora: para isso existe o `Kanban`.
- Depois de um arrasto, o WebKit não dispara o próximo `pointerdown`. Quem precisa saber onde o gesto começou ouve também o
  `mousedown`.
- O Safari não manda `dragover` no movimento em que o ponteiro entra em outro elemento. A lista e o `Kanban` aceitam também o
  `dragenter`; sem isso, quem solta nesse instante perde o arrasto.
