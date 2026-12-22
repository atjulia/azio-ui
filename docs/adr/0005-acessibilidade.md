# 0005 — Acessibilidade como requisito verificado

- Status: Aceita
- Data: 2026-12-22

## Contexto

Acessibilidade é requisito do Azio, não recurso opcional. Requisito sem verificação automática
regride.

## Decisão

Meta: **WCAG 2.2 AA**. Verificação em quatro níveis:

1. **Tokens:** os pares de cor usados juntos (texto/fundo, borda/fundo, foco) têm contraste
   testado em todos os temas (4.5:1 texto, 3:1 elementos não textuais).
2. **Testes de componente:** cada componente roda `axe-core` (`test/axe.ts`) e testa teclado e
   estados com Testing Library.
3. **Lint:** `eslint-plugin-jsx-a11y`.
4. **Storybook:** o addon de a11y marca violações como erro.

Componentes simples usam HTML nativo. Para componentes complexos (Dialog, Combobox, Menu,
Tooltip), a escolha entre implementação própria, **React Aria** ou **Radix Primitives** será
decidida em ADR própria no primeiro desses componentes.

## Consequências

- Todo token semântico novo de texto ou borda precisa de um par no teste de contraste.
- O contraste não é verificável no jsdom; ele é coberto pelos testes de tokens e pelo Storybook.
- O ESLint fica na v9 enquanto o `eslint-plugin-jsx-a11y` não suportar a v10.
