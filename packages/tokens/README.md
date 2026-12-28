# @azio-ui/tokens

Design tokens do Azio, independentes de plataforma, no formato DTCG 2025.10.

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
