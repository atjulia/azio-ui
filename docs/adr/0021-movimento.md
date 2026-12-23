# 0021 — Movimento e microinterações

- Status: Aceita
- Data: 2026-12-23

## Contexto

A ADR 0011 definiu durações e uma curva, mas poucas peças respondiam ao toque: a marca do Checkbox
surgia de uma vez, a linha das abas saltava, e o Toast sumia sem aviso. Movimento demais também é
problema: atrasa quem usa e causa mal-estar em parte das pessoas.

## Decisão

1. **O movimento responde a uma ação ou mostra de onde algo veio.** Nada se move sozinho, exceto o
   Spinner. O que vem com a página, como o Alert, não entra animado.
2. **Nunca se espera por ele.** A ação vale no toque; o movimento acontece junto. O destaque dos
   itens do Menu é imediato, porque as setas podem ser mais rápidas que qualquer transição.
3. **Dois tokens novos:** `easing.spring`, que passa do ponto e volta, só em peças pequenas (marcas e
   Switch), e `duration.slow` (240 ms), o teto para qualquer movimento.
4. **CSS e APIs do navegador, sem biblioteca:** `@starting-style` nas entradas e âncora CSS na linha
   das abas. Só o Toast usa JavaScript, para sair e para deslizar os vizinhos.
5. **De preferência `opacity`, `scale` e `translate`,** que não refazem o layout. As exceções são
   peças pequenas ou eventos raros: o Switch, a linha das abas e a altura do Accordion.
6. **`prefers-reduced-motion` desliga todo deslocamento.**

| Componente               | Resposta                                                             |
| ------------------------ | -------------------------------------------------------------------- |
| Button                   | Recua ao pressionar; o Spinner surge aos poucos                      |
| Checkbox, Radio          | Recua ao pressionar; a marca salta; o ✓ vira – no estado parcial     |
| Switch                   | O botão estica ao pressionar e desliza com um leve ressalto          |
| Input, Select, Textarea  | A borda escurece sob o ponteiro; o anel de foco se abre; a seta gira |
| FieldError, ErrorSummary | Surgem com um pequeno deslocamento                                   |
| Menu, Tooltip            | Crescem a partir de quem abriu                                       |
| Dialog                   | Sobe e cresce levemente                                              |
| Tabs                     | A linha desliza até a aba; o conteúdo surge aos poucos               |
| Accordion                | A seta gira, a altura abre e o conteúdo surge                        |
| Toast                    | Entra pela borda, encolhe ao sair, e a pilha abre e fecha deslizando |

## Alternativas consideradas

- **Motion (Framer Motion):** facilita saídas e reordenação, mas pesaria em todo consumidor para
  algo que só o Toast precisa.
- **Efeito de onda no botão (Material):** exige JavaScript e um elemento extra por botão.
- **View Transitions:** congela a página durante a troca; pesado demais para uma aba.

## Consequências

- Em navegadores sem um desses recursos, a mudança é imediata, e nada deixa de funcionar.
  Hoje, a linha das abas não desliza no Firefox, e a altura do Accordion só é animada no Chromium.
- Testes que medem posição ou contraste precisam esperar as transições.
