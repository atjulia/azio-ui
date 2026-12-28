# 0028 — Tema completo definido pela aplicação

- Status: Aceita
- Data: 2026-12-28

## Contexto

A primeira aplicação a usar o Azio tem identidade própria: cinzas, fontes e raios diferentes. A ADR 0024 só
cobria duas cores. O resto dependia de CSS solto, sem nomes conferidos e sem aviso de contraste.

## Decisão

1. **O Azio continua neutro, com a fonte do sistema.** A identidade de cada produto é um tema, escrito e
   mantido pela aplicação.
2. **`createThemeCss` aceita o tema inteiro:** cores exatas em `light` e `dark`, `font` e `radius`. Os nomes
   das cores são os tokens semânticos, conferidos pelo TypeScript.
3. **Cores exatas não são ajustadas.** Quem as informa quer aquele valor. `findContrastIssues` aponta os
   pares que não passam, para usar em um teste.
4. **`action` e `accent` continuam ajustadas,** agora contra as superfícies do próprio tema.
5. **Token novo para títulos:** `font.family.heading` e `font.weight.heading`. Sem tema, segue a fonte do
   texto.

## Alternativas consideradas

- **Adotar a identidade do primeiro produto como padrão:** todo outro consumidor teria de desfazê-la.
- **`ThemeProvider` em React:** as variáveis CSS já fazem isso, também no servidor.
- **Recusar um tema sem contraste:** travaria a aplicação no meio de um ajuste. Um teste é o lugar certo.

## Consequências

- Os nomes dos tokens semânticos passam a ser API pública: renomear um quebra temas.
- Carregar as fontes é tarefa da aplicação.
