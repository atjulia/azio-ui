# @azio-ui/react

## 0.2.1

### Patch Changes

- d72f4a4: O README mostra como aplicar o fundo, a cor do texto e a fonte do tema na página.
- db04642: Dentro de um `Card` ou de uma `ListRow`, o ícone do `InputGroup` e a seta do `Select` voltam a aparecer.
- 577987b: Arrastar no `Kanban` só renderiza os cartões que mudam, o que tira as pausas em quadros grandes. A `CommandPalette`
  fechada não percorre mais os itens a cada renderização da aplicação.
- @azio-ui/tokens@0.2.1

## 0.2.0

### Minor Changes

- d92040a: Novos `FilterChip`, `ProgressBar`, `ProgressRing`, `CheckCircle`, `List`, `StatStrip`, `EmptyState`, `ErrorState`,
  `Skeleton`, `Kbd`, `CommandPalette` e `Carousel`. O `Badge` aceita ícone e `color`, para etiquetas de assunto. O degradê do
  `Card` é opcional, com `gradient`.
- 329966d: Novos `Card`, `Popover`, `ConfirmDialog`, `Drawer`, `AppShell`, `NavItem`, `NavSubmenu`, `NavGroup`, `Avatar` e
  `IconTile`. O `Dialog` ganhou `DialogHeader`, e o `DialogClose` com `label` vira um botão de ícone. O `MenuList` aceita
  `side`. Um `Menu` dentro de outra camada flutuante volta a devolver o foco ao botão quando fecha. Mensagens de erro e
  descrições das props agora estão em inglês.
- 2eeeeeb: Temas completos com `createThemeCss` (cores exatas por tema, fontes e raios) e `findContrastIssues` para
  conferir o contraste. Novos `IconButton`, `Link` e `InputGroup`; `RadioGroup` com as variantes `card`, `chip`
  e `segmented`; `Textarea` cresce com o texto. O Kanban aceita `renderColumnHeader`, `renderColumnFooter` e
  largura das colunas. O título do `KanbanCard` passou de negrito para seminegrito. No Safari, o `RadioGroup`
  volta a mostrar o foco ao trocar de opção com as setas.

### Patch Changes

- c211d33: Endereço do repositório nos dados do pacote.
- 79be134: No `Kanban`, um cartão solto rapidamente vai para onde o ponteiro está. Antes, ele podia não sair do lugar.
- c277174: Os tipos não importam mais arquivos CSS, o que dava erro em projetos com `skipLibCheck: false`.
- Updated dependencies [c211d33]
- Updated dependencies [2eeeeeb]
  - @azio-ui/tokens@0.2.0

## 0.1.0

### Minor Changes

- b851e8f: Primeira versão: 22 componentes, temas claro e escuro e cores da marca com `createThemeCss`.

### Patch Changes

- Updated dependencies [b851e8f]
  - @azio-ui/tokens@0.1.0
