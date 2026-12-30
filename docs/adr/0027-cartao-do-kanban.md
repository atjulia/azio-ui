# 0027 — Peças do cartão do Kanban e cores de categoria

- Status: Aceita. A [ADR 0044](0044-graficos.md) acrescentou o roxo às cores de categoria
- Data: 2026-12-28

## Contexto

O `Kanban` só recebia `renderCard`, e cada aplicação desenhava o cartão do zero. A primeira ideia, um cartão
com props como `current` e `alert`, só servia para quadros de projetos. O Azio precisa atender também
atendimento, vendas, pedidos e o que mais vier.

## Decisão

1. **O cartão é composto por peças:** `KanbanCard`, `KanbanCardHeader`, `KanbanCardTitle` e `KanbanCardRow`.
   Todas são opcionais, vão em qualquer ordem e se misturam com outros componentes. Nenhuma sabe o que é um
   prazo ou uma tarefa. O `Kanban` também não sabe o que há no cartão.
2. **`StepProgress` é um componente à parte,** útil fora do Kanban. Sem `label`, é decorativo, para quando o
   texto já está ao lado.
3. **`variant="plain"` tira a moldura das colunas.** A área de soltar continua a mesma e aparece durante o
   arrasto.
4. **Seis cores de categoria nos tokens:** azul, ciano, verde-água, verde, laranja e rosa. O texto tem
   contraste de 4,5:1 e o traço, de 3:1, nos dois temas. Vermelho fica de fora, porque é de `danger`.
   A cor vai no `KanbanCard`, e o que está dentro dele a herda.
5. **Com `KanbanCard`, o botão de mover aparece ao passar o mouse ou ao receber o foco.** No toque, fica
   sempre visível.

## Alternativas consideradas

- **Um cartão pronto, com uma prop para cada informação:** cada uso novo pediria outra prop.
- **Slots por nome (`slots={{ header, footer }}`):** fixam a ordem e a quantidade, e fogem do que `Alert`,
  `Dialog` e `Menu` já fazem.
- **Cor livre (`color="#..."`):** não há como garantir o contraste nos dois temas.

## Consequências

- Quem usa escreve um pouco mais em `renderCard`, e pode criar o próprio cartão sobre as peças.
- As peças são só estrutura e texto, o que facilita a mesma API no React Native.
- Categorias demais repetem cores. O nome precisa aparecer, porque a cor não é pista suficiente.
- As cores de categoria não mudam com `createThemeCss`.
