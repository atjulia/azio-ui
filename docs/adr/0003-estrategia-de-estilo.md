# 0003 — CSS puro com prefixo, camadas e data-attributes

- Status: Aceita
- Data: 2026-12-22

## Contexto

Uma biblioteca de componentes precisa de estilos que funcionem com qualquer bundler, não pesem em
runtime, funcionem com SSR/RSC e sejam fáceis de sobrescrever pelo consumidor.

## Decisão

- **CSS puro**, um arquivo por componente (`Button.css`), importado pelo próprio componente. No
  build, todo o CSS vai para um único `@azio-ui/react/styles.css`.
- **Classes com prefixo** `azio-` (`.azio-button`), sem hash.
- **Cascade layers:** tudo fica em `@layer azio.tokens` e `@layer azio.components`. CSS do
  consumidor fora de camadas vence sem `!important`.
- **Variantes e tamanhos em data-attributes** (`data-variant="primary"`, `data-size="sm"`), não
  em classes modificadoras: o CSS fica legível e o JS não monta strings de classe.
- **Propriedades privadas** `--_*` dentro do componente: as variantes só trocam valores
  (`--_bg`, `--_fg`); o layout fica num lugar só.
- Hover dentro de `@media (hover: hover)`; respeito a `prefers-reduced-motion` e `forced-colors`.

## Alternativas consideradas

- **CSS-in-JS em runtime** (styled-components, Emotion): custo em runtime e atrito com RSC.
- **CSS Modules:** o hash nas classes dificulta o override pelo consumidor.
- **vanilla-extract / Tailwind:** acoplam o build do consumidor ou exigem uma etapa extra, sem
  ganho proporcional para uma biblioteca.

## Consequências

- O consumidor importa um único CSS: `import '@azio-ui/react/styles.css'`.
- As classes `azio-*` fazem parte da superfície pública: renomear é mudança que quebra.
- A customização recomendada é sobrescrever **tokens semânticos**, não classes internas.
