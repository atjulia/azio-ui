# 0025 — Kanban com arrastar nativo e menu

- Status: Aceita
- Data: 2026-12-28

## Contexto

Um quadro depende de arrastar, e arrastar exclui quem usa teclado, leitor de tela ou tem dificuldade
motora. O WCAG 2.5.7 exige um caminho sem arrastar.

## Decisão

1. **Arrastar com o recurso do navegador** (`draggable`), sem biblioteca. Ele já traz a imagem do cartão, a
   rolagem perto das bordas e o cancelamento com Esc.
2. **Cada cartão tem um botão que é alça e menu.** O menu leva a qualquer coluna, para cima ou para baixo. É
   o mesmo caminho para teclado, leitor de tela, toque e mouse, e reaproveita o `Menu`.
3. **Pelo menu, o foco acompanha o cartão.** Toda mudança é anunciada em uma região `role="status"`.
4. **Recebe dados, não composição.** `columns` e `onChange` descrevem o quadro inteiro, porque a ordem é o
   próprio estado. `renderCard` deixa o conteúdo livre. É um desvio da ADR 0004.
5. **Só controlado.** Quem usa quase sempre salva a mudança em um servidor.
6. **Uma linha mostra onde o cartão vai entrar.** Os outros não se mexem durante o arrasto.

## Alternativas consideradas

- **Pragmatic drag and drop (Atlassian):** também usa o arrastar nativo e é a primeira opção se
  precisarmos de casos que ele não cobre bem.
- **dnd-kit:** anima os vizinhos e tem modo de teclado próprio, mas é uma dependência maior.
- **Modo de teclado com "pegar" e "soltar":** exige aprender comandos; um menu todos conhecem.

## Consequências

- No toque, o arrasto nativo depende de o sistema aceitar toque longo. O menu funciona sempre.
- Arrastar colunas, limite de cartões por coluna e listas virtualizadas ficaram de fora até haver uso real.
- Cada cartão traz o próprio menu no HTML. Com centenas de cartões, será preciso medir.
