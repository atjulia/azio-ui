# 0033 — Desempenho do Kanban e da busca rápida

- Status: Aceita
- Data: 2026-12-29

## Contexto

A ADR 0025 previa medir o Kanban com centenas de cartões. Medimos no Chromium, com o processador 4 vezes mais
lento, e achamos dois custos que se repetem:

- no Kanban, cada mudança de posição ao arrastar renderizava todos os cartões;
- a `CommandPalette` fechada percorria todos os itens a cada renderização da aplicação.

## Decisão

1. **Cada cartão do Kanban é um componente com `memo`** (`KanbanItem`). Ao arrastar, só renderiza o que muda. As
   funções que ele recebe mantêm a identidade durante o arrasto.
2. **A `CommandPalette` não renderiza a busca enquanto está fechada.** O `memo` também mantém os resultados como
   estavam durante a saída. Cada abertura começa do zero.

| Medida                                         | Antes | Depois |
| ---------------------------------------------- | ----- | ------ |
| Kanban, arrastar com 400 cartões               | 30 ms | 3 ms   |
| Kanban, arrastar com 1.000 cartões             | 75 ms | 3 ms   |
| Busca fechada, 1.000 itens, a cada atualização | 24 ms | 6 ms   |
| Busca fechada, 3.000 itens, a cada atualização | 47 ms | 7 ms   |

## Alternativas consideradas

- **Montar os itens do `Menu` só ao abrir:** economiza cerca de 35 ms, uma vez, em 1.000 cartões. Em troca, os itens
  somem do HTML inicial e dos testes de quem usa o pacote.
- **`content-visibility: auto` nos resultados da busca:** ficou igual ou mais lento.
- **Lista virtualizada:** dependência ou bastante código, e atrapalha a busca do navegador e o leitor de tela.

## Consequências

- Abrir a busca ficou cerca de 15% mais lento, porque a primeira renderização passou para esse momento.
- Soltar um cartão ainda renderiza o quadro inteiro, uma vez.
- `renderCard` depende só do que recebe e do que a aplicação renderizar de novo: alterar um cartão sem criar outro
  objeto não atualiza a tela.
