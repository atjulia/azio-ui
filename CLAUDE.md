# Azio — guia para agentes

Design System independente (React 19 + TypeScript). Leia `docs/adr/` antes de decisões de
arquitetura; decisão nova ou mudança de decisão vira ADR nova.

## Estrutura

- `packages/tokens` (`@azio-ui/tokens`): primitivos (`src/primitives.ts`) e temas semânticos
  (`src/semantic.ts`) em TS no formato DTCG 2025.10 (ADR 0012). `scripts/build-css.ts` gera `dist/tokens.css`.
  Sem dependência de React: é o pacote que será compartilhado com React Native.
- `packages/react` (`@azio-ui/react`): componentes Web. `Button` é a referência de padrões;
  `Field` + `Label` + `Input`, a referência de composição e formulários.
- `apps/site`: site de documentação (ADR 0052), publicado no GitHub Pages a cada mudança na `main`. Lê os
  exemplos (`Name.examples.tsx`) e os tipos ao lado dos componentes: exemplo, código e tabela de props saem de lá.
  Componente novo entra em `src/content.ts` (sem isso a geração para), onde também fica a área de cada exemplo, e pode
  ajustar a prévia da lista em `src/parts/pictures.tsx`.

## Regras

- Cores nos componentes vêm só de tokens **semânticos** (`--azio-color-bg-action`), nunca de
  primitivos. Nenhum valor literal de cor ou espaçamento.
- Linguagem visual (ADRs 0011, 0015, 0022 e 0051): a cor do Azio é `lime.300` (`#bdf36b`), exata no
  botão principal (`action`), com texto escuro. `accent` informa (seleção, foco, link) e, no tema claro,
  usa um tom mais escuro. Perigo é tonal; profundidade por tom; sombra só no que flutua
  (`styles/raised.css`); raio `sm` em marcações, `md` em controles, `lg` em contêineres; movimento segue
  a ADR 0021 (só em resposta a uma ação, até 240 ms, desligado com `prefers-reduced-motion`).
- Estrutura de componente: `Name.tsx`, `Name.css` (se houver estilo próprio), `Name.test.tsx`, `Name.examples.tsx`, `index.ts`.
- Exemplos (ADR 0053): cada função exportada é um exemplo, na ordem da página. O comentário dela é o texto, e o título
  fica em `src/content.ts`. O código mostrado é o da função, então ela precisa funcionar se for copiada.
- CSS: classe `azio-<nome>` dentro de `@layer azio.components`; variantes via `data-*`;
  propriedades privadas `--_*`.
- Diálogos seguem a ADR 0009 (`<dialog>` nativo). O jsdom não tem `showModal`: os testes unitários
  usam `installDialogStub()` (`test/dialog.ts`). Para `popover`, `installPopoverStub()`
  (`test/popover.ts`), em `*.interaction.test.tsx`.
- `Drawer`, cartão que abre algo e estrutura da aplicação seguem a ADR 0030. O corte entre celular e
  computador é 48rem.
- Dados, estados, `CommandPalette` e `Carousel` seguem a ADR 0031. Link ou botão que cobre um contêiner:
  `utils/Cover.tsx`. Progresso sempre com o valor em texto.
- Validação (ADR 0039): o navegador verifica, e `FieldError when="missing" | "invalid"` mostra o texto da aplicação. Todo
  controle novo entra em `src/forms.browser.test.tsx`, que cobra o mesmo comportamento de todos.
- Bibliotecas de formulário (ADR 0043): `zod` e `react-hook-form` só em testes e exemplos. Controle novo entra também em
  `src/form-libraries.browser.test.tsx`. Um estado ajustado durante o render não pode receber, nos eventos, o valor que já tem.
- Erro de uso que não aparece na tela vira `warn()` (`utils/warn.ts`), sempre dentro de
  `if (process.env.NODE_ENV !== 'production')` (ADR 0040). Os exemplos não podem gerar nenhum aviso.
- Números (ADR 0041): valor `number | null`, texto só pelo `Intl`, com `utils/number.ts`. Não arredonde nem corte o que a
  pessoa digitou: recuse e diga.
- Datas (ADRs 0035 e 0038): texto `AAAA-MM-DD`, nunca `Date`, com `utils/day.ts`. O `DatePicker` valida e mostra o
  próprio erro, só ao sair do campo ou enviar. Seta de anterior e próximo:
  `utils/Arrow.tsx`, que acompanha a direção do texto.
- Cores escolhidas pela pessoa (ADR 0045): texto `#rrggbb`, com `utils/color.ts`. O `ColorPicker` é um campo com um painel, e o
  que está no painel fica fora do formulário (`form=""`).
- `Table`, `Pagination` e `Breadcrumb` seguem a ADR 0036: tabela nativa, sem `role="grid"`; ordenar, filtrar e
  paginar os dados é da aplicação.
- `Combobox` segue a ADR 0037: o foco fica no campo e a lista é um `popover` manual. `multiple` muda o tipo do
  valor. Ações, como criar, são itens da lista, e só Enter ou clique as executam (ADR 0042). Busca em texto: `searchWords` e `hasWords` (`utils/normalizeText.ts`).
- Camadas flutuantes seguem a ADR 0013: `popover` nativo, classe `azio-floating` com `data-side` e
  `data-align`, e `trackPosition()` enquanto abertas. Sem portal, `z-index` nem biblioteca de posição.
  Só fazem sentido no navegador: teste-as em `*.browser.test.tsx`.
- Toast (ADR 0048): com um `<dialog>` modal aberto, os Toasts ficam dentro dele (`useFollowDialogs.ts`). Nada fora de um
  diálogo modal recebe clique, foco ou leitor de tela.
- Opções no `Menu` (ADR 0049) valem na hora. Valor de formulário é `Select` ou `RadioGroup`.
- Foco, teclado nativo, rolagem, layout e RTL são testados em `*.browser.test.tsx` (ADR 0010).
  Componente novo entra em `src/a11y.browser.test.tsx` e em `src/ssr.test.tsx`.
- RTL: use propriedades lógicas (`inset-inline-start`, `padding-inline`), nunca `:dir()` nem
  `translate` horizontal. O build converte `:dir()` em `:lang()`, que ignora o atributo `dir`.
- Props estendem o elemento nativo (`ComponentPropsWithRef<'el'>`); `ref` como prop (sem
  `forwardRef`); `className` é combinado com `cx`; props do Azio vêm depois do spread.
- `'use client'` no topo de todo módulo de componente que usa hooks ou contexto (RSC).
- Controles de formulário seguem as ADRs 0007 e 0008: ligam-se ao `Field` com
  `useFieldControl(props)`; grupos usam `Fieldset`/`RadioGroup` com `Legend`. Aparência comum em
  `styles/text-control.css` e `styles/choice-control.css`. Erros do envio: `ErrorSummary` (ADR 0016).
- Imports relativos em `packages/react` usam extensão `.js`; em `packages/tokens`, `.ts`.
- Todo componente tem teste de teclado/estados e `axeViolations(container)` vazio.
- Novo token semântico de texto ou borda: adicione o par no teste de contraste
  (`packages/tokens/src/contrast.ts`).
- Temas: a identidade de um produto é um tema da aplicação, nunca o padrão do Azio (ADR 0028). Nome de token
  semântico é API pública.
- Cores da marca: `createThemeCss` (ADR 0024). Token novo de `action` ou `accent` entra nela e no teste.
- Campo com um painel: `useCloseWhen` (`utils/useCloseWhen.ts`) fecha o painel quando o campo fica bloqueado. Entra no teste
  de `src/forms.browser.test.tsx`.
- Itens que mudam de lugar (ADRs 0025, 0046 e 0047): `Kanban`, `SortableList` e `SortableListGroup` dividem
  `utils/useReorder.ts`, `utils/MoveTrigger.tsx` e `styles/reorder.css`. Todo arrasto tem o mesmo caminho pelo menu.
- Gráficos (ADR 0044): o desenho é `aria-hidden`, e os dados são uma `<dl>` que o leitor de tela sempre lê. A ordem de
  `CHART_COLORS` (`utils/chart.ts`) é calculada: mudou uma cor de categoria, o teste diz se ela ainda serve.
- Cor de categoria (ADR 0027): `color.text.category` e `color.bg.category`. Não indicam situação.
- Ícones (ADR 0023): `lucide-react` só nos exemplos e no site, nunca no código do pacote.
- Mudança visível para quem usa os pacotes leva um arquivo em `.changeset/` (ADR 0026). Publicar é decisão
  da mantenedora: não publique sem pedido explícito.
- API pública: `src/api.test.ts` guarda a lista do que o pacote exporta. `pnpm check:packages` usa os pacotes
  como quem instala.
- Não adicione dependências sem justificar (e registrar em ADR quando for estrutural).
- Segurança e tamanho (ADR 0032): ações da CI fixadas pelo commit; o pnpm recusa versões com menos de 3 dias;
  `pnpm check:size` limita o que cada componente pesa.
- Código, comentários, testes, mensagens de erro, commits, branches e PRs em inglês. Docs, ADRs, changesets e textos dos
  exemplos em PT-BR.

## Verificação

`pnpm check` precisa passar (prettier, eslint, build, typecheck, testes unitários e no navegador).
Na primeira vez, `pnpm test:browser:install`. A CI (`.github/workflows/ci.yml`) roda as mesmas etapas.
