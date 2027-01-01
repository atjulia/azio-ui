# @azio-ui/react

## 0.3.2

### Patch Changes

- 63fd8f2: O README e a descrição dos pacotes mostram o que há neles hoje: validação, gráficos e listas que a pessoa reordena.
- c8252f8: Novo `SortableListGroup`: listas reordenáveis que trocam itens entre si, arrastando ou pelo menu da alça. Você monta cada lista na página com `renderList`, e um item pode ser solto em qualquer ponto dela, mesmo vazia. O `SortableList` continua igual.
- c8252f8: `Menu`: novos `MenuRadioGroup` e `MenuRadioItem`, para escolhas que valem na hora, como o tema ou a situação. A opção atual vem marcada e, pelo teclado, o menu abre nela.
- 68c35ef: **Muda o comportamento.** `toast()`: todo Toast some em 5 segundos, também o que tem uma ação, que antes ficava até ser fechado. A contagem para com o ponteiro ou o foco nele. Para manter um na tela, use `persistent: true`.
- c8252f8: `Toaster`: com um `Dialog`, um `Drawer` ou outro `<dialog>` modal aberto, os Toasts vão para dentro dele. Agora recebem clique e foco, e são anunciados pelo leitor de tela. No `Drawer`, ficam acima dos botões do rodapé, e Esc em um Toast fecha só o Toast.
- Updated dependencies [63fd8f2]
  - @azio-ui/tokens@0.3.2

## 0.3.1

### Patch Changes

- 80b906f: Em aparelhos lentos, o foco não se perde mais quando o envio do formulário, ou o link do `ErrorSummary`, abre a seção do
  `Accordion` onde está o campo com erro.
- @azio-ui/tokens@0.3.1

## 0.3.0

### Minor Changes

- ec9f9b8: Durante o desenvolvimento, o console avisa quando um campo não tem nome acessível ou uma data não está em `AAAA-MM-DD`. Os avisos
  saem do pacote de produção. `Checkbox`, `Radio` e `Switch` não aceitam mais `readOnly` nos tipos: o navegador já o
  ignorava.
- a7040a4: Novos `Calendar` e `DatePicker`. A data pode ser digitada ou escolhida, com limites e dias recusados, no idioma da
  página e sem dependência nova. O campo mostra o formato, põe as barras sozinho e avisa quando a data não é válida.
- 3c40f17: Novo `Combobox`: campo para escolher uma ou várias opções (`multiple`) de uma lista longa digitando parte do nome, com
  grupos, busca no servidor e sem dependência nova.
- c33ff1a: Gráficos: `BarChart`, para comparar valores; `DonutChart`, para mostrar como um todo se divide; e `ProgressRings`, para várias
  metas juntas. Todos têm os nomes e os valores em texto, lidos pelo leitor de tela.

  Nova cor de categoria, `purple`, em `Badge`, `Card`, `IconTile` e nos outros componentes com `color`.

- ec9f9b8: `Fieldset` tem `required`: exige ao menos um `Checkbox` marcado, com a mensagem em `<FieldError when="missing">`.

  `ErrorSummary` acha os erros do formulário sozinho quando não recebe `errors`, e `title` pode ser uma função com a
  quantidade. O link abre a aba ou a seção onde o campo está.

- ec9f9b8: `Combobox` tem `max` e `maxMessage`, para limitar quantas opções podem ser escolhidas, `selectAllLabel`, para escolher todas de
  uma vez, e `createLabel` com `onCreate`, para criar o que não está na lista.
- c17a67b: Novo `SortableList`: uma lista que a pessoa reordena arrastando ou pelo menu da alça, com o leitor de tela anunciando a nova
  posição. As peças da linha são as mesmas do `List`.

  `Kanban`: no Safari, depois de arrastar um cartão, selecionar o texto de um campo dentro de um cartão não arrasta mais o
  cartão. Um link que cobre o cartão inteiro não é mais arrastado no lugar dele.

- ec9f9b8: Novo `NumberInput`, para números, moedas e unidades no idioma da página: o valor é um número, e o texto se organiza ao sair do
  campo. Novo `FieldCounter`, que conta os caracteres e recusa o envio acima do limite, sem cortar o texto.
- 49fdce0: Novo `ColorPicker`: um campo para digitar o código da cor ou escolher em um painel, com área de tom, matiz e cores prontas.
- aa308d8: Novo `Separator`, com texto opcional no meio. `TabList` tem a variante `pill`, e `Card` tem `CardMedia`, para a imagem
  chegar até a borda, e `size="sm"`. O ícone das abas fica alinhado com o texto.
- 6a1861b: Novos `Table`, `Pagination` e `Breadcrumb`. A tabela tem ordenação no título da coluna, seleção, cabeçalho fixo e rolagem
  pelo teclado; a paginação funciona com botões ou links.
- 011d59d: `FieldError` tem `when="missing"` e `when="invalid"`: a mensagem da aplicação aparece no lugar do balão do navegador, em
  todos os campos, sem estado nem código de validação. Um campo com erro em uma aba escondida ou em uma seção fechada agora
  aparece ao enviar o formulário; antes, o envio parava sem dizer nada.

### Patch Changes

- 3eda398: Os campos funcionam com react-hook-form e Zod, com a receita no README. `focus()` em um `Fieldset` ou `RadioGroup` leva à
  opção escolhida ou ao primeiro campo; antes, não fazia nada, e um erro no grupo ficava sem o foco.
- 3589401: O esmaecido do `Carousel` aparece do lado certo em idiomas da direita para a esquerda.
- a7040a4: Em idiomas da direita para a esquerda, as setas do `Carousel` apontam para o lado certo.
- 49f0798: No Safari, soltar um item do `Kanban` logo depois de o ponteiro entrar em outro elemento não cancela mais o arrasto.
- 8075044: Valores inesperados deixaram de quebrar a tela: progresso com um número inválido, `Pagination` além da última página,
  `Tabs` com uma aba que não existe, `ErrorSummary` com dois erros no mesmo campo e `Avatar` sem nome. Um `Fieldset` desabilitado agora
  desabilita também os grupos dentro dele.

  Escolher um item do `Menu` antes de ele terminar de abrir não causa mais um erro no Chromium quando o botão tem `Tooltip`.

- Updated dependencies [c33ff1a]
  - @azio-ui/tokens@0.3.0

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
