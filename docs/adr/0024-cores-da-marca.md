# 0024 — Cores da marca com `createThemeCss`

- Status: Aceita
- Data: 2026-12-28

## Contexto

Trocar a cor principal já era possível em CSS, mas não era fácil. Só no botão são quatro variáveis em
cada tema, e nada avisava quando o texto ficava ilegível. Também há aplicações em que quem usa escolhe a
cor.

## Decisão

1. **`createThemeCss({ action, accent })`, em `@azio-ui/tokens`.** Recebe uma cor de cada e devolve CSS. É
   uma função pura, sem React: serve no build, no servidor e no navegador.
2. **O contraste é garantido.** A cor é ajustada só até passar no WCAG AA. Um teste percorre 216 cores nos
   dois temas.
3. **O texto do botão é branco** quando a cor tem ao menos 3:1 com ele, com um leve escurecimento até
   4,5:1. Abaixo disso, é preto.
4. **`light-dark()`** resolve os dois temas em uma declaração, seguindo o `color-scheme` de cada tema.
5. **Situação não é marca:** sucesso, atenção e perigo ficam de fora.

## Alternativas consideradas

- **Só documentar as variáveis:** deixa o contraste e o tema escuro por conta de cada aplicação.
- **Derivar as variações em CSS (`color-mix`, cor relativa):** não garante contraste, e `contrast-color()`
  ainda não cobre o que precisamos.
- **`ThemeProvider` em React:** exigiria contexto para algo que uma variável CSS já faz.

## Consequências

- A cor na tela pode diferir um pouco da pedida, sobretudo no tema escuro.
- A mistura com branco ou preto é em sRGB: cores muito ajustadas perdem um pouco de saturação.
- O CSS vale para a página inteira. Cores diferentes por trecho ainda não têm suporte.
