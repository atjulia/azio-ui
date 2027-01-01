# Architecture Decision Records

Decisões de arquitetura do Azio, uma por arquivo. Uma ADR aceita não é editada para mudar de ideia:
crie uma nova que a substitua e marque a antiga como `Substituída por ADR-NNNN`.

| ADR                                                          | Decisão                                                   | Status |
| ------------------------------------------------------------ | --------------------------------------------------------- | ------ |
| [0001](0001-monorepo-pnpm-workspaces.md)                     | Monorepo com pnpm workspaces                              | Aceita |
| [0002](0002-design-tokens.md)                                | Tokens em TS (formato DTCG) com gerador próprio           | Aceita |
| [0003](0003-estrategia-de-estilo.md)                         | CSS puro com prefixo, camadas e data-attributes           | Aceita |
| [0004](0004-api-de-componentes.md)                           | Convenções de API dos componentes React                   | Aceita |
| [0005](0005-acessibilidade.md)                               | Acessibilidade como requisito verificado                  | Aceita |
| [0006](0006-distribuicao-e-escopo-npm.md)                    | Escopo `@azio-ui` e formato de distribuição               | Aceita |
| [0007](0007-composicao-de-formularios.md)                    | Composição de campos: Field, Label, Input                 | Aceita |
| [0008](0008-controles-de-escolha-e-grupos.md)                | Checkbox, Radio e grupos com Fieldset                     | Aceita |
| [0009](0009-dialog-nativo.md)                                | Dialog sobre o `<dialog>` nativo                          | Aceita |
| [0010](0010-testes-no-navegador.md)                          | Testes no navegador com Vitest e Playwright               | Aceita |
| [0011](0011-linguagem-visual.md)                             | Linguagem visual: Camada neutra                           | Aceita |
| [0012](0012-dtcg-2025-10.md)                                 | Tokens no formato DTCG 2025.10                            | Aceita |
| [0013](0013-camadas-flutuantes.md)                           | Tooltip e Menu com Popover e âncora CSS                   | Aceita |
| [0014](0014-select-nativo.md)                                | Select sobre o `<select>` nativo                          | Aceita |
| [0015](0015-paleta-neutra-e-perigo-tonal.md)                 | Paleta neutra e ação de perigo tonal                      | Aceita |
| [0016](0016-resumo-de-erros.md)                              | Resumo de erros do formulário                             | Aceita |
| [0017](0017-componentes-de-status.md)                        | Alert, Badge e Spinner                                    | Aceita |
| [0018](0018-carregamento-no-button.md)                       | Carregamento no Button                                    | Aceita |
| [0019](0019-tabs-e-accordion.md)                             | Tabs e Accordion                                          | Aceita |
| [0020](0020-toast.md)                                        | Toast                                                     | Aceita |
| [0021](0021-movimento.md)                                    | Movimento e microinterações                               | Aceita |
| [0022](0022-superficie-flutuante.md)                         | Superfície flutuante com sombra suave                     | Aceita |
| [0023](0023-icones.md)                                       | Ícones: Lucide sugerido, sem dependência                  | Aceita |
| [0024](0024-cores-da-marca.md)                               | Cores da marca com `createThemeCss`                       | Aceita |
| [0025](0025-kanban.md)                                       | Kanban com arrastar nativo e menu                         | Aceita |
| [0026](0026-licenca-e-versoes.md)                            | Licença MIT, Changesets e publicação aprovada à mão       | Aceita |
| [0027](0027-cartao-do-kanban.md)                             | Peças do cartão do Kanban e cores de categoria            | Aceita |
| [0028](0028-temas-da-aplicacao.md)                           | Tema completo definido pela aplicação                     | Aceita |
| [0029](0029-formularios-fase-1.md)                           | Escolhas em cartões, campos com ícone e links             | Aceita |
| [0030](0030-estrutura-e-camadas-fase-2.md)                   | Cartão, Drawer, popover e estrutura da aplicação          | Aceita |
| [0031](0031-dados-estados-e-busca-rapida.md)                 | Dados, estados e busca rápida                             | Aceita |
| [0032](0032-dependencias-tamanho-e-react-minimo.md)          | Dependências protegidas, limite de tamanho e React mínimo | Aceita |
| [0033](0033-desempenho-do-kanban-e-da-busca.md)              | Desempenho do Kanban e da busca rápida                    | Aceita |
| [0034](0034-separador-abas-em-pilula-e-imagem-no-cartao.md)  | Separador, abas em pílula e imagem no cartão              | Aceita |
| [0035](0035-calendar-e-datepicker.md)                        | Calendar e DatePicker                                     | Aceita |
| [0036](0036-tabela-paginacao-e-trilha.md)                    | Tabela, paginação e trilha de navegação                   | Aceita |
| [0037](0037-combobox.md)                                     | Combobox                                                  | Aceita |
| [0038](0038-validacao-do-datepicker.md)                      | Validação do DatePicker                                   | Aceita |
| [0039](0039-validacao-dos-campos.md)                         | Validação dos campos                                      | Aceita |
| [0040](0040-avisos-grupo-obrigatorio-e-resumo-automatico.md) | Avisos de uso, grupo obrigatório e resumo automático      | Aceita |
| [0041](0041-numeros-e-contador.md)                           | Campo numérico e contador de caracteres                   | Aceita |
| [0042](0042-limite-todas-e-criar-no-combobox.md)             | Combobox: limite, selecionar todas e criar                | Aceita |
| [0043](0043-bibliotecas-de-formulario.md)                    | Zod e react-hook-form                                     | Aceita |
| [0044](0044-graficos.md)                                     | Gráficos: barras, rosca e anéis de metas                  | Aceita |
| [0045](0045-seletor-de-cor.md)                               | Seletor de cor                                            | Aceita |
| [0046](0046-lista-reordenavel.md)                            | Lista reordenável                                         | Aceita |
| [0047](0047-listas-que-trocam-itens.md)                      | Listas que trocam itens entre si                          | Aceita |
| [0048](0048-toast-dentro-do-dialogo.md)                      | Toast dentro do diálogo aberto                            | Aceita |
| [0049](0049-opcoes-no-menu.md)                               | Opções no Menu, com a atual marcada                       | Aceita |
| [0050](0050-tempo-do-toast.md)                               | Todo Toast some em 5 segundos                             | Aceita |
| [0051](0051-cor-principal.md)                                | Cor principal do Azio                                     | Aceita |
| [0052](0052-site-de-documentacao.md)                         | Site de documentação próprio                              | Aceita |

## Modelo

```md
# NNNN — Título

- Status: Proposta | Aceita | Substituída por ADR-NNNN
- Data: AAAA-MM-DD

## Contexto

## Decisão

## Alternativas consideradas

## Consequências
```
