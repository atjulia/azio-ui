# 0010 — Testes no navegador com Vitest e Playwright

- Status: Aceita
- Data: 2026-12-22

## Contexto

O jsdom não tem layout, foco real, camada superior nem `showModal`. Na construção do Switch e do
Dialog, quatro defeitos passaram pelos testes unitários e só apareceram no navegador. Menu, Tooltip
e Combobox dependem ainda mais desses comportamentos.

## Decisão

1. **Dois projetos no Vitest:** `unit` (jsdom, `*.test.tsx`) e `browser` (`*.browser.test.tsx`), este
   em Chromium, Firefox e WebKit. O `pnpm check` roda os dois.
2. **O que vai para `browser`:** só o que o jsdom não cobre — foco, teclado nativo, rolagem, layout,
   RTL e contraste. Props, estados e ARIA continuam em `unit`, que é mais rápido.
3. **`src/a11y.browser.test.tsx`** roda o axe com contraste em todos os componentes, nos dois temas.
   Todo componente novo entra lá.
4. **Dependências:** `playwright` e `@vitest/browser-playwright`. A Testing Library continua
   renderizando os componentes; as interações usam o `userEvent` do Vitest, que gera eventos reais.

## Alternativas consideradas

- **Playwright Test separado:** segundo executor, segunda configuração e um servidor para subir.
- **Addon de testes do Storybook:** roda as stories no navegador, mas também sobre o Vitest browser
  mode. Pode ser somado depois, sem retrabalho.
- **Só Chromium:** não teria revelado o campo coberto pelo rodapé do Dialog, que só ocorre no WebKit.

## Consequências

- É preciso instalar os navegadores uma vez: `pnpm test:browser:install`. O script desliga a limpeza
  automática do Playwright, que apagaria do cache navegadores usados por outros projetos.
- O WebKit do Playwright é próximo do Safari, mas não é o Safari. Leitores de tela continuam sendo
  conferidos à mão.
- No macOS, o Tab do Safari só para em campos de texto. Testes de Tab usam Option+Tab no WebKit.
