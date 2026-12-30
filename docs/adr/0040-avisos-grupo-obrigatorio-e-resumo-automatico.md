# 0040 — Avisos de uso, grupo obrigatório e resumo automático

- Status: Aceita
- Data: 2026-12-30

## Contexto

Depois da ADR 0039, três problemas continuavam com quem usa o Azio:

- **Erros de uso silenciosos.** Um campo sem nome, uma data em `DD/MM/AAAA` ou um `Checkbox readOnly` não quebram nada na
  tela. Só quem usa leitor de tela, ou quem envia o formulário, descobre.
- **“Escolha ao menos uma” não existe no navegador** para um grupo de `Checkbox` (ADR 0008).
- **O `ErrorSummary` pedia uma lista** que repetia o que já estava nos `FieldError`, com `noValidate`, um `id` por campo e um
  estado só para isso (ADR 0016).

## Decisão

Avisos:

1. **Um `console.warn` durante o desenvolvimento, uma vez por problema,** com o elemento e o que fazer. O código fica dentro
   de `if (process.env.NODE_ENV !== 'production')`, como no React, e sai do pacote final da aplicação.
2. **Só para o que é sempre um erro:** controle sem nome acessível, data em outro formato, `Fieldset required` sem a mensagem,
   `ErrorSummary` fora de um formulário, limite do `Combobox` sem explicação.
3. **O que os tipos conseguem recusar, eles recusam:** `readOnly` em `Checkbox`, `Radio` e `Switch` é ignorado pelo
   navegador, e agora não compila.

Grupo obrigatório:

4. **`Fieldset required` exige ao menos um `Checkbox`.** Muda o item 5 da ADR 0008. O primeiro controle habilitado do grupo
   recusa o envio, então o foco, o `ErrorSummary` e o `form.matches(':valid')` funcionam como nos outros campos.
5. **Só vale com `<FieldError when="missing">`.** Sem a mensagem da aplicação, o balão do navegador apontaria para a primeira
   opção, como se ela fosse a obrigatória.

Resumo:

6. **Sem `errors`, o `ErrorSummary` acha os erros no formulário.** Ele lê, na ordem da tela, os `FieldError` visíveis e o
   que o navegador recusou. Onde a aplicação não escreveu a mensagem, usa a do navegador com o nome do campo.
7. **A lista fica parada até o próximo envio.** Se cada item sumisse ao ser corrigido, a página se mexeria enquanto a pessoa
   digita.
8. **O link abre a aba ou a seção** onde o campo está.
9. **`title` pode ser uma função** que recebe a quantidade.
10. **`errors` e `submitCount` continuam** para bibliotecas de formulário. No modo automático, mudar `submitCount` faz o resumo
    ler a tela de novo, para um erro que veio do servidor.

## Alternativas consideradas

- **Lançar um erro em vez de avisar:** derrubaria uma tela que funciona para a maioria das pessoas.
- **Regra de lint própria:** mais um pacote, e não vê o que só existe na tela pronta, como um `Label` em outro componente.
- **Um componente `CheckboxGroup` com lista de valores:** o formulário já envia os valores, e o `Fieldset` já dá o nome.
- **Um componente `Form`:** o `<form>` nativo basta. O resumo o encontra a partir de onde está.
- **Juntar os erros pelo contexto do React:** dependeria da ordem de montagem. A ordem da tela é a do `form.elements`.

## Consequências

- Usar o pacote direto no navegador, sem empacotador, exige definir `process.env.NODE_ENV`, como no React.
- Leitores de tela não anunciam que um grupo de `Checkbox` é obrigatório: diga no `Legend` ou em uma `FieldDescription`.
- `pnpm check:size` mede o pacote como em produção, sem os avisos.
- Não testado com leitor de tela.
