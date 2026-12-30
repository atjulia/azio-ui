# 0036 — Tabela, paginação e trilha de navegação

- Status: Aceita
- Data: 2026-12-30

## Contexto

Faltavam peças para listas longas e páginas em níveis: comparar dados em colunas, mudar de página e voltar para um nível
acima. As referências foram o shadcn, os padrões da WAI-ARIA e o GOV.UK.

## Decisão

1. **`Table` é o HTML nativo com estilo.** As peças são as mesmas do shadcn, e a aplicação decide o que vai em cada
   célula. O Azio não ordena, não filtra e não pagina os dados.
2. **A tabela rola dentro da própria área.** Quando não cabe, a área entra na ordem do Tab e recebe o nome da tabela. Quando
   cabe, não é uma parada a mais. Usa `role="group"`, e não `region`, para não criar um marco na página por tabela.
3. **`TableHeaderCell` serve para colunas e linhas.** Com `scope="row"`, o leitor de tela diz de quem é cada valor.
4. **Ordenar é um botão no título da coluna.** Só a coluna ordenada tem `aria-sort`, e o ícone muda de forma, não só de cor.
5. **`selected` só pinta a linha.** Quem informa a seleção é o `Checkbox`: `aria-selected` não vale em uma tabela comum.
6. **A linha não muda quando o mouse passa,** porque não abre nada. O que abre é o link ou o botão dentro dela.
7. **`Pagination` recebe a página e o total, e monta os botões.** A quantidade de botões não muda de uma página para a outra,
   então "Próxima" fica no mesmo lugar. Reticências nunca escondem uma página só.
8. **Os botões viram links com `getHref` ou `render`.** Assim a página pode ser salva e aberta em outra aba.
9. **Na última página, "Próxima" fica bloqueada com `aria-disabled`,** e não some nem perde o foco.
10. **`BreadcrumbItem` com `current` é texto,** a não ser que receba um endereço. Para um caminho longo, `render` aceita um
    `Menu` no lugar do link, sem uma peça própria.

## Alternativas consideradas

- **TanStack Table, como no Data Table do shadcn:** resolve ordenação, filtro e seleção de tabelas grandes, mas é uma
  dependência e uma forma de organizar os dados. A aplicação pode usá-lo com estas peças.
- **`role="grid"`:** muda o teclado para setas entre células, como em uma planilha. Não serve para ler dados.
- **Transformar as linhas em cartões no celular:** perde a comparação entre colunas, que é o motivo da tabela.
- **Peças separadas para a paginação, como no shadcn:** cada aplicação teria de refazer a conta das reticências.

## Consequências

- Colunas fixas na lateral, redimensionar colunas e listas com milhares de linhas ficam para quando houver necessidade.
- Depois de trocar de página, levar o foco para o começo da lista é papel da aplicação.
- Um `Menu` na trilha navega por ação, não por link: não abre em outra aba.
- Não testado com leitor de tela nem em celular real.
