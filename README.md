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

**Customização:** os estilos ficam nas camadas `azio.tokens` e `azio.components`; seu CSS fora de
camadas vence sem `!important`. Prefira sobrescrever tokens semânticos:

```css
:root {
  --azio-color-bg-action: #7c3aed; /* botão principal */
  --azio-color-text-on-action: #ffffff;
}
```

## Arquitetura

As decisões e seus motivos estão em [`docs/adr/`](docs/adr/).
