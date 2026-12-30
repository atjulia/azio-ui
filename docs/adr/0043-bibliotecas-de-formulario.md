# 0043 — Zod e react-hook-form

- Status: Aceita
- Data: 2026-12-30

## Contexto

A ADR 0039 deixou as regras em JavaScript fora do Azio: quem usa uma biblioteca de formulários continua com `invalid`. Isso
nunca tinha sido testado. Todos os campos passaram pelos mesmos testes com react-hook-form e Zod, que são os mais usados.
A maior parte já funcionava, mas apareceram erros, e alguns deles também aconteciam sem biblioteca.

## Decisão

1. **O Azio continua sem validador.** `zod`, `react-hook-form` e `@hookform/resolvers`, que liga os dois, são dependências
   só de desenvolvimento, para testes e stories. Quem instala o Azio não recebe nenhum deles.
2. **Nada específico de uma biblioteca no código.** O que foi corrigido vale para qualquer uma:
   - **`Fieldset` e `RadioGroup` recebem `focus()`.** No navegador, um grupo ignora essa chamada, e o react-hook-form a usa para
     levar ao primeiro erro. O foco vai para a opção escolhida ou para o primeiro campo.
   - **Com `noValidate`, o `ErrorSummary` não usa o texto do navegador.** Enquanto uma regra demorava, ele mostrava “Preencha
     este campo” e depois trocava.
   - **O `DatePicker` mostra a própria mensagem no envio também com `noValidate`,** e o `FieldError` da aplicação espera. Antes,
     apareciam as duas.
   - **`Fieldset required` não avisa no console com `noValidate`:** quem exige a escolha é a aplicação.
3. **Um valor que a aplicação tira não volta.** Em `DatePicker`, `NumberInput` e `Calendar`, limpar o valor depois de uma resposta do
   servidor podia trazer o texto antigo de volta, com ou sem biblioteca. O React guarda uma mudança que não muda nada e pode
   aplicá-la mais tarde, por cima do que foi ajustado durante o render. Por isso, um estado ajustado no render só recebe
   mudanças de verdade nos eventos.

## Alternativas consideradas

- **`<Form schema={...}>` no Azio,** com qualquer validador que siga o Standard Schema: seria uma biblioteca de formulários para manter, e
  as que existem já resolvem isso. Pode voltar se o mesmo código se repetir em vários projetos.
- **Aceitar `register` em todos os campos:** o react-hook-form leria o texto da tela, como `1.234,50`, e não o número.
- **Um pacote `@azio-ui/react-hook-form`:** a ligação de cada campo é uma linha.

## Consequências

- Com o `ErrorSummary`, use `shouldFocusError: false` e passe o `submitCount`. Sem o primeiro, o foco pode passar pelo campo
  antes de chegar ao resumo; sem o segundo, uma regra que demora fica fora da lista.
- Todo campo com `Controller` precisa de um valor inicial. O react-hook-form não aceita `undefined`.
- `setValue` em um `Textarea` com `register` não atualiza o `FieldCounter`: o navegador não avisa quando o código escreve no campo. Use
  `Controller`.
- Campo novo entra também em `src/form-libraries.browser.test.tsx`.
- Não testado com outras bibliotecas, com leitor de tela nem em celular real.
