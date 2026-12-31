# @azio-ui/tokens

Design tokens do Azio: cores, espaços e fontes em CSS e JavaScript, no formato DTCG 2025.10, e temas gerados com as cores
da sua marca. Não dependem do React.

[Repositório](https://github.com/atjulia/azio-ui) ·
[Histórico](https://github.com/atjulia/azio-ui/blob/main/packages/tokens/CHANGELOG.md)

Se você usa `@azio-ui/react`, o CSS dos tokens já vem junto. Instale este pacote para trocar as cores da
marca ou para ler os valores em JavaScript.

```sh
npm install @azio-ui/tokens
```

## Cores da marca

`createThemeCss` gera o CSS dos temas claro e escuro a partir de uma cor `#rrggbb`, ajustando-a só o
necessário para o contraste passar no WCAG AA:

```ts
import { createThemeCss } from '@azio-ui/tokens';

const css = createThemeCss({ action: '#7c3aed', accent: '#7c3aed' });
```

`action` é o que a pessoa pode fazer, como o botão principal. `accent` é o que está selecionado, focado
ou é link.

## Um tema completo

Também dá para definir as cores exatas de cada tema, as fontes e os raios:

```ts
import { createThemeCss, findContrastIssues } from '@azio-ui/tokens';
import type { ThemeOptions } from '@azio-ui/tokens';

const theme: ThemeOptions = {
  light: { 'bg.canvas': '#f1f1f3', 'text.subtle': '#5d5d66' },
  dark: { 'bg.canvas': '#09090b', 'text.subtle': '#a5a5ae' },
  font: { body: 'Geist, sans-serif' },
  radius: { md: 10 },
};

const css = createThemeCss(theme);
findContrastIssues(theme); // pares que não passam no WCAG AA; vazio quando está tudo certo
```

Cores exatas não são ajustadas. Carregar as fontes é tarefa da aplicação.

## Só o CSS

```ts
import '@azio-ui/tokens/tokens.css';
```

Todas as variáveis começam com `--azio-`. Prefira as semânticas (`--azio-color-text`) às da paleta
(`--azio-color-neutral-900`), que não mudam com o tema.

## Valores em JavaScript

```ts
import { primitives, resolveTokens, themes } from '@azio-ui/tokens';

const values = resolveTokens(themes.dark, primitives);
values['color.bg.surface']; // { colorSpace: 'srgb', components: [...], hex: '#151517' }
```

## Licença

MIT
