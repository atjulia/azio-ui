# Azio

Design System independente: tokens, componentes e padrões de interface reutilizáveis, acessíveis e
consistentes. Foco inicial em Web (React), com arquitetura preparada para React Native.

## Pacotes

| Pacote                                | Descrição                                                                      |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| [`@azio-ui/tokens`](packages/tokens/) | Design tokens independentes de plataforma (primitivos + temas). Gera CSS vars. |
| [`@azio-ui/react`](packages/react/)   | Componentes React para Web.                                                    |
| [`docs`](apps/docs/)                  | Storybook: documentação e desenvolvimento isolado dos componentes.             |

## Requisitos

- Node 22.12+ (`.nvmrc`)
- pnpm 10 (`corepack enable` usa a versão de `packageManager`)

## Comandos

```sh
pnpm install
pnpm test:browser:install  # navegadores dos testes (uma vez)
pnpm dev          # Storybook em http://localhost:6006
pnpm test         # testes unitários de todos os pacotes
pnpm test:browser # testes em Chromium, Firefox e WebKit
pnpm test:coverage # unitários e navegadores, com o relatório de cobertura
pnpm build        # build dos pacotes
pnpm check        # formatação + lint + build + typecheck + testes (rode antes de abrir PR)
```

## Uso

```tsx
import '@azio-ui/react/styles.css'; // uma vez, na raiz da aplicação
import { Button } from '@azio-ui/react';

export function Example() {
  return <Button variant="primary">Salvar</Button>;
}
```

**Temas:** seguem `prefers-color-scheme` por padrão. Para fixar, use `data-theme="light"` ou
`data-theme="dark"` em `<html>` ou em qualquer elemento (vale para a subárvore).

**Cores da marca:** `createThemeCss` gera o CSS dos dois temas a partir de uma cor, com contraste
garantido. Detalhes em Foundations/Temas, no Storybook.

```tsx
import { createThemeCss } from '@azio-ui/tokens';

<style>{createThemeCss({ action: '#7c3aed', accent: '#7c3aed' })}</style>;
```

**Customização:** os estilos ficam nas camadas `azio.tokens` e `azio.components`; seu CSS fora de
camadas vence sem `!important`. Prefira sobrescrever tokens semânticos.

## Arquitetura

As decisões e seus motivos estão em [`docs/adr/`](docs/adr/).

## Versões

Mudança que afeta quem usa os pacotes leva um registro: `pnpm changeset` pergunta o tipo e pede o texto do
histórico. Os dois pacotes têm sempre a mesma versão. Em `0.x`, uma mudança que quebra é `minor`.

Para publicar:

1. Rode `pnpm changeset version`, confira os `CHANGELOG.md` e envie para a `main`.
2. No GitHub, em **Actions → Publicar no npm**, clique em **Run workflow**.
3. No npm, em **Staged Packages**, aprove `@azio-ui/tokens` e depois `@azio-ui/react`.

Se só um dos pacotes chegar à área de espera, rejeite-o no npm antes de rodar de novo.

## Licença

[MIT](LICENSE)
