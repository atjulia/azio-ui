# 0026 — Licença MIT, Changesets e publicação aprovada à mão

- Status: Aceita
- Data: 2026-12-28

## Contexto

O Azio vai ser público no npm (ADR 0006). Faltavam a licença, o controle de versões e a forma de publicar.

## Decisão

1. **Licença MIT.** É a mais comum entre bibliotecas de interface e permite uso comercial.
2. **Changesets** para versão e histórico. É uma dependência só de desenvolvimento. O texto do histórico é
   escrito junto com a mudança, por quem a fez.
3. **`@azio-ui/react` e `@azio-ui/tokens` têm sempre a mesma versão,** para ninguém precisar descobrir quais
   combinam.
4. **Começa em `0.1.0`.** Em `0.x`, uma mudança que quebra sobe o `minor`.
5. **A primeira versão é publicada à mão.** O npm só aceita configurar a CI para um pacote que já existe.
6. **Depois, a CI publica sem token** (_trusted publishing_) na área de espera do npm (`npm stage publish`), e
   uma pessoa aprova com verificação em duas etapas.

## Alternativas consideradas

- **Versão e histórico a partir das mensagens de commit:** o texto acaba escrito para quem mantém, não para
  quem usa.
- **Token do npm guardado no GitHub:** vale por muito tempo e, se vazar, publica em nosso nome.

## Consequências

- `"private": true` ficou nos pacotes até a preparação da `0.1.0`. Sem ele, nada além do login no npm
  impede uma publicação.
- Com o repositório privado, o npm não gera o atestado de origem do pacote.
