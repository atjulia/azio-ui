# 0001 — Monorepo com pnpm workspaces

- Status: Aceita
- Data: 2026-12-22

## Contexto

O Azio começa na Web, mas precisa expandir para React Native sem reescrever a base. Tokens e
contratos de API devem ser compartilháveis; a renderização não.

## Decisão

Monorepo com **pnpm workspaces**, sem orquestrador de tarefas:

```
packages/tokens   @azio-ui/tokens  fonte da verdade visual, sem React
packages/react    @azio-ui/react   componentes Web
apps/docs         Storybook
```

Um pacote `@azio-ui/react-native` entra quando o Mobile começar. Um pacote `core`/`headless`
só será criado quando existir lógica real compartilhada entre as duas plataformas — não antes.

## Alternativas consideradas

- **Pacote único:** mais simples, mas prende os tokens ao React DOM. Separar depois quebraria a
  API pública.
- **Turborepo/Nx:** cache e orquestração de builds não se pagam com dois ou três pacotes. O
  `pnpm -r` já respeita a ordem topológica. Reavaliar se o build passar de ~1 min.

## Consequências

- Os tokens nascem independentes de plataforma.
- O `pnpm` com isolamento estrito impede imports de dependências não declaradas.
- Rodar o Storybook exige o build de `@azio-ui/tokens` antes (`pnpm dev` já faz isso).
