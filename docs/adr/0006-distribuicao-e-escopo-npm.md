# 0006 — Escopo `@azio-ui` e formato de distribuição

- Status: Aceita
- Data: 2026-12-22

## Contexto

O escopo `@azio` já está registrado no npm por terceiros. Por enquanto o Azio é consumido apenas
dentro do workspace.

## Decisão

- **Escopo `@azio-ui`**: nome de produto, não de pessoa (`@atjulia` foi descartado para manter o
  Azio independente).
- Os pacotes ficam com `"private": true` até a decisão de publicar, o que impede publicação
  acidental.
- **ESM apenas**, com `.d.ts`. `react` e `react-dom` são `peerDependencies`.
- Build com Vite em modo biblioteca e `preserveModules` (um arquivo por módulo: tree-shaking
  previsível). Tipos gerados pelo `tsc`.
- CSS único em `@azio-ui/react/styles.css`, que já inclui os tokens.

## Consequências

- Antes de publicar: criar a organização `azio-ui` no npm, remover `private`, adotar Changesets
  para versionamento e changelog, e configurar CI.
- Consumidores CommonJS sem bundler não são suportados.
