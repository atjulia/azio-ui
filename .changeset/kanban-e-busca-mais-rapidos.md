---
'@azio-ui/react': patch
---

Arrastar no `Kanban` só renderiza os cartões que mudam, o que tira as pausas em quadros grandes. A `CommandPalette`
fechada não percorre mais os itens a cada renderização da aplicação.
