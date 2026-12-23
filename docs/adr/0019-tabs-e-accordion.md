# 0019 — Tabs e Accordion

- Status: Aceita
- Data: 2026-12-23

## Contexto

Os dois escondem parte do conteúdo. O navegador tem um elemento para seções que abrem e fecham
(`<details>`), mas não tem um para abas.

## Decisão

1. **Accordion usa `<details>` e `<summary>`.** Teclado, leitor de tela e busca na página vêm do
   navegador. `exclusive` dá o mesmo `name` aos itens, e o navegador mantém só um aberto.
2. **Accordion não é exclusivo por padrão.** Fechar algo que a pessoa abriu atrapalha quem compara.
3. **Tabs segue o padrão da WAI-ARIA**, sem dependência: só a aba selecionada está na ordem do Tab;
   setas, Home e End trocam de aba na hora.
4. **`value` ou `defaultValue` é obrigatório em Tabs.** Sem aba selecionada, o teclado não teria por
   onde entrar na lista.
5. **Os painéis ficam montados.** Formulários em abas não perdem o que foi digitado.
6. **A aba selecionada usa `accent`** (ADR 0011: azul informa seleção). O item aberto do Accordion
   ganha o tom `subtle`.

## Alternativas consideradas

- **Accordion com botão e `aria-expanded`:** permite animação em todos os navegadores e títulos como
  cabeçalho, mas refaz o que já é nativo e perde a busca na página.
- **Trocar de aba só com Enter:** útil quando cada aba busca dados e demora. Pode virar uma opção se
  houver esse caso.
- **Montar só o painel ativo:** mais leve, mas perde o estado.

## Consequências

- A abertura do Accordion só é animada onde há `interpolate-size` (hoje, navegadores baseados em
  Chromium). Nos demais, é imediata.
- Um cabeçalho (`h3`) dentro do título do Accordion pode não aparecer na navegação por cabeçalhos do
  leitor de tela.
- Painéis pesados precisam ser adiados pela aplicação.
