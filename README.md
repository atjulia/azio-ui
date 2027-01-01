<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/logo-dark.svg">
    <img src="docs/images/logo-light.svg" alt="AzioUI" height="48">
  </picture>
</h1>

Design system para React com mais de 50 componentes acessíveis, formulários com validação e as cores da sua marca.
Sem dependências de terceiros.

[![npm](https://img.shields.io/npm/v/%40azio-ui%2Freact?label=npm&color=bdf36b)](https://www.npmjs.com/package/@azio-ui/react)
[![CI](https://github.com/atjulia/azio-ui/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/atjulia/azio-ui/actions/workflows/ci.yml)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-bdf36b)](LICENSE)

[Documentação](https://atjulia.github.io/azio-ui/) ·
[Começando](#começando) ·
[Componentes](#componentes) ·
[Temas](#temas) ·
[Decisões de arquitetura](docs/adr/) ·
[Como contribuir](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/cover-dark.png">
  <img src="docs/images/cover-light.png" alt="Componentes do Azio: formulário de um projeto com equipe, data e cor, lista de tarefas que pode ser reordenada, filtros, gráfico de barras, gráfico de rosca, cartão de projeto e aviso de sucesso.">
</picture>

## Destaques

- **Acessível:** HTML nativo sempre que resolve, uso completo pelo teclado, até para mover itens, e contraste WCAG AA
  conferido em teste.
- **Formulários com validação:** o navegador verifica, e a mensagem é sua. Também funciona com Zod e react-hook-form.
- **Leve:** só React e CSS puro. Comprimido, um `Button` soma menos de 1 kB de JavaScript, e todos os componentes juntos,
  menos de 40 kB. O CSS inteiro tem menos de 22 kB.
- **Com a sua marca:** temas claro e escuro, e uma cor já basta para gerar os dois com contraste garantido.
- **Fácil de ajustar:** seu CSS vence o do Azio sem `!important`.
- **Em qualquer idioma:** nenhum texto vem embutido, e o layout acompanha a direção da escrita.
- **Testado:** cada mudança passa por Chromium, Firefox e WebKit.

## Começando

```sh
npm install @azio-ui/react
```

Importe o CSS uma vez, na raiz da aplicação, e use os componentes:

```tsx
import '@azio-ui/react/styles.css';
import { Button, Field, FieldError, Input, Label } from '@azio-ui/react';

export function Newsletter() {
  return (
    <form>
      <Field required>
        <Label>E-mail</Label>
        <Input type="email" name="email" />
        <FieldError when="missing">Digite o seu e-mail.</FieldError>
        <FieldError when="invalid">Digite um e-mail completo, como nome@exemplo.com.</FieldError>
      </Field>
      <Button type="submit">Assinar</Button>
    </form>
  );
}
```

Requer React 19. O [guia do pacote](packages/react/README.md) mostra como aplicar o fundo e a fonte na página, validar
formulários e ajustar os estilos.

## Componentes

| Grupo            | O que tem                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| Ações            | Botões, links, menu e busca rápida                                                              |
| Formulários      | Campos de texto, número, data e cor, listas com busca, opções, interruptor e resumo de erros    |
| Estrutura        | Layout da aplicação com barra lateral, cartões, abas, seções que abrem, trilha e carrossel      |
| Camadas          | Diálogo, confirmação, painel lateral, popover e dica                                            |
| Dados            | Tabela, paginação, listas, itens que a pessoa reordena, Kanban, gráficos, progresso e etiquetas |
| Avisos e estados | Alerta, notificação, carregamento, tela vazia e tela de erro                                    |

O [site](https://atjulia.github.io/azio-ui/componentes/) mostra todos, com exemplos, código, props e quando não usar.

## Temas

O tema claro ou escuro segue a preferência do sistema. Para usar a cor da sua marca, instale também `@azio-ui/tokens`:

```tsx
import { createThemeCss } from '@azio-ui/tokens';

<style>{createThemeCss({ action: '#7c3aed', accent: '#7c3aed' })}</style>;
```

Também dá para definir as [cores exatas, as fontes e os raios](packages/tokens/README.md#um-tema-completo).

## Pacotes

| Pacote                                         | Para que serve                                              | Versão                                                                                                                        |
| ---------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| [`@azio-ui/react`](packages/react/README.md)   | Componentes React para Web                                  | [![npm](https://img.shields.io/npm/v/%40azio-ui%2Freact?label=&color=bdf36b)](https://www.npmjs.com/package/@azio-ui/react)   |
| [`@azio-ui/tokens`](packages/tokens/README.md) | Cores, espaços e fontes, em CSS e JavaScript; gera os temas | [![npm](https://img.shields.io/npm/v/%40azio-ui%2Ftokens?label=&color=bdf36b)](https://www.npmjs.com/package/@azio-ui/tokens) |

O Azio está em `0.x`: uma versão `minor` pode trazer mudanças que quebram, sempre descritas no
[histórico](packages/react/CHANGELOG.md).

## Contribuir

O [guia de contribuição](CONTRIBUTING.md) explica como preparar o ambiente, testar e publicar. As
[decisões de arquitetura](docs/adr/) contam o porquê de cada escolha.

## Licença

[MIT](LICENSE)
