# 0002 — Tokens em TypeScript (formato DTCG) com gerador próprio

- Status: Aceita (itens 2 e 3 revistos pela ADR-0012)
- Data: 2026-12-22

## Contexto

Os tokens são a parte do Design System que certamente será compartilhada entre Web e Mobile. Eles
precisam suportar temas (claro/escuro) e gerar saídas diferentes por plataforma.

## Decisão

1. **Duas camadas:**
   - **primitivos** (`color.blue.600`, `space.4`): a paleta e as escalas brutas;
   - **semânticos** (`color.bg.accent`, `color.text.subtle`): descrevem intenção e variam por tema.

   Componentes consomem **apenas semânticos**. Tokens de componente (`button.bg`) só serão
   criados quando houver necessidade concreta de customizar um componente isoladamente.

2. **Fonte da verdade em TypeScript**, com a forma do DTCG (`$value`, `$type`, aliases
   `{color.blue.600}`). O tipo `Theme` garante em compilação que todo tema tem as mesmas chaves.

3. **Unidades neutras de plataforma:** dimensões são números em px lógicos. A saída Web converte
   para `rem` (respeita a fonte configurada pelo usuário); o React Native usará o número direto.

4. **Gerador próprio** (`scripts/build-css.ts`, ~50 linhas) produz `tokens.css`. A lógica de
   resolução (`resolve.ts`) é exportada e servirá a outras plataformas.

## Alternativas consideradas

- **Style Dictionary:** padrão de mercado e multiplataforma, mas hoje há uma única saída. Como os
  tokens já seguem o formato DTCG, migrar quando o Mobile chegar significa trocar o gerador, não
  reescrever os tokens.
- **CSS vars escritas à mão:** zero ferramenta, mas não geram nada para o React Native e não
  permitem testar temas e contraste.

## Consequências

- Temas, aliases e contraste WCAG são verificados em testes (`packages/tokens/test`).
- Na saída CSS, aliases viram `var(--azio-...)`: o CSS gerado é rastreável no DevTools.
- O segmento `default` é omitido no nome da var: `color.bg.accent.default` → `--azio-color-bg-accent`.
- Sombras são strings CSS por enquanto; o React Native vai exigir outro formato (`shadow*`/
  `elevation`). Decidir quando o Mobile começar.
