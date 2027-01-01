# 0047 — Listas que trocam itens

- Status: Aceita
- Data: 2027-01-01

## Contexto

A ADR 0046 deixou de fora mover um item para outra lista, porque o `Kanban` já fazia isso. O uso mostrou um caso que ele não
cobre: etapas uma embaixo da outra, cada uma com título, progresso, lista e um formulário para acrescentar itens. Sem
isso, mudar uma tarefa de etapa exigia abrir a tarefa e trocar um campo.

## Decisão

1. **`SortableListGroup` recebe todas as listas**, e o `onChange` devolve todas, com o item já no lugar novo, e o que mudou.
   Os outros dados de cada lista são mantidos. O `SortableList` não muda para quem já o usa.
2. **A página monta cada lista.** `renderList` recebe a lista e as linhas prontas, e decide o título e o que vai em volta. As
   linhas já têm o título como nome acessível.
3. **Tudo o que `renderList` devolve aceita o item solto.** No título, ele vai para o início; depois das linhas, para o fim. Uma
   lista curta ou vazia também é fácil de acertar.
4. **Pelo menu da alça, o item vai para o fim da outra lista.** Ele não passa na frente do que já tem ordem ali. O foco vai junto,
   e o leitor de tela ouve a lista e a posição.
5. **Uma lista vazia mostra `labels.empty`.** Sem uma área visível, não haveria onde soltar.
6. **Com um só item, a alça continua,** desde que haja outra lista para onde ir.

## Alternativas consideradas

- **Um contexto em volta de vários `SortableList`:** cada lista teria o próprio `onChange`, e mover entre duas exigiria juntar
  duas mudanças de estado. A ordem entre listas é um estado só.
- **Só avisar o que mudou:** mais simples por dentro, mas cada aplicação refaria a conta de tirar e pôr o item.
- **Uma variante vertical do `Kanban`:** ele define título, contagem e coluna. Aqui, a página já tem isso pronto.
- **Ir para o início da outra lista, como no `Kanban`:** em um quadro, o cartão que chega fica à vista no topo. Em uma lista por
  prioridade, chegaria como o primeiro.

## Consequências

- Os `id` dos itens são únicos em todas as listas do grupo.
- Cada linha traz no menu o nome de todas as listas. Com 200 itens em 10 listas, arrastar e soltar continuam leves. Com muito mais,
  será preciso medir.
- Se a lista de destino estiver escondida, como em um `Accordion` fechado, o item vai, mas o foco não tem para onde ir. Abra a seção
  no `onChange`.
- Não é possível arrastar entre dois grupos.
