<div align="center">

# Azio

Design system para React: acessível, sem dependências externas e pronto para as cores da sua marca.

[![npm](https://img.shields.io/npm/v/%40azio-ui%2Freact?label=npm&color=2563eb)](https://www.npmjs.com/package/@azio-ui/react)
[![CI](https://github.com/atjulia/azio-ui/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/atjulia/azio-ui/actions/workflows/ci.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-2563eb)](LICENSE)

[Componentes](packages/react/README.md#componentes) ·
[Temas](packages/react/README.md#temas) ·
[Decisões de arquitetura](docs/adr/) ·
[Como contribuir](CONTRIBUTING.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-dark.png">
  <img src="docs/images/cover-light.png" alt="Componentes do Azio: formulário em um cartão, lista de tarefas, filtros, progresso, cartões de projeto e aviso de sucesso.">
</picture>

## Destaques

- **Acessível:** HTML nativo sempre que resolve, uso completo pelo teclado e contraste WCAG AA conferido em teste.
- **Leve:** só React e CSS puro, sem bibliotecas de terceiros.
- **Com a sua marca:** temas claro e escuro, e uma cor já basta para gerar os dois com contraste garantido.
- **Fácil de ajustar:** seu CSS vence o do Azio sem `!important`.
- **Em qualquer idioma:** nenhum texto vem embutido; todos são props.
- **Testado:** cada mudança passa por Chromium, Firefox e WebKit.

## Começando

```sh
npm install @azio-ui/react
```

Importe o CSS uma vez, na raiz da aplicação, e use os componentes:

```tsx
import '@azio-ui/react/styles.css';
import { Button, Field, Input, Label } from '@azio-ui/react';

export function Newsletter() {
  return (
    <form>
      <Field required>
        <Label>E-mail</Label>
        <Input type="email" name="email" />
      </Field>
      <Button type="submit">Assinar</Button>
    </form>
  );
}
```

Requer React 19. O [guia do pacote](packages/react/README.md) mostra como aplicar o fundo e a fonte na página, trocar
as cores e ajustar os estilos.

## Pacotes

| Pacote                                         | Para que serve                                              | Versão                                                                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`@azio-ui/react`](packages/react/README.md)   | Componentes React para Web                                  | [![npm](https://img.shields.io/npm/v/%40azio-ui%2Freact?label=&color=2563eb)](https://www.npmjs.com/package/@azio-ui/react)   |
| [`@azio-ui/tokens`](packages/tokens/README.md) | Cores, espaços e fontes, em CSS e JavaScript; gera os temas | [![npm](https://img.shields.io/npm/v/%40azio-ui%2Ftokens?label=&color=2563eb)](https://www.npmjs.com/package/@azio-ui/tokens) |

O Azio está em `0.x`: uma versão `minor` pode trazer mudanças que quebram, sempre descritas no
[histórico](packages/react/CHANGELOG.md).

## Documentação

O Storybook mostra cada componente com exemplos, props e quando não usar. Por enquanto, ele roda no seu computador:

```sh
pnpm install
pnpm dev # http://localhost:6006
```

## Contribuir

O [guia de contribuição](CONTRIBUTING.md) explica como preparar o ambiente, testar e publicar.

## Licença

[MIT](LICENSE)
