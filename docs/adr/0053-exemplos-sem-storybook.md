# 0053 — Exemplos em arquivos próprios, sem o Storybook

- Status: Aceita
- Data: 2027-01-01

## Contexto

O site (ADR 0052) passou a fazer o que o Storybook fazia, lendo os mesmos arquivos `*.stories.tsx`. Manter os dois custava
dois geradores de páginas na CI, guias repetidos e um formato que só o Storybook entende. Com ele, o código mostrado no site
precisava ser remontado a partir de `args`, `render` e decorators.

## Decisão

1. **O Storybook sai do projeto:** `apps/docs`, os pacotes `storybook`, `@storybook/*` e `eslint-plugin-storybook`.
2. **Cada componente tem um `Name.examples.tsx`,** no lugar do `Name.stories.tsx` da ADR 0004. Cada função exportada é um
   exemplo, e a ordem do arquivo é a da página.
3. **O comentário da função é o texto do exemplo.** O título e o tamanho da área ficam em `apps/site/src/content.ts`, porque
   são do site e não do componente.
4. **O código mostrado é o do arquivo.** Ele precisa funcionar quando alguém o copia: nada de valores vindos de fora.

## Alternativas consideradas

- **Manter o formato do Storybook sem o Storybook:** evitaria reescrever os exemplos, mas deixaria no projeto uma convenção
  sem a ferramenta que a explica, e um leitor mais complicado.
- **Manter o Storybook só para desenvolver:** ele tem controles de props e uma verificação de acessibilidade em cada exemplo.
  O site recarrega na hora do mesmo jeito, e a acessibilidade já é cobrada nos testes de navegador.

## Consequências

- Não há controles para mudar as props ao vivo.
- `pnpm dev` abre o site.
- Os exemplos são funções comuns de React, verificadas pelo TypeScript e pelo ESLint. A geração do site para se um deles
  falhar.
- As decisões anteriores que citam o Storybook continuam como registro da época.
