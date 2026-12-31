# 0039 — Validação dos campos

- Status: Aceita, completada pelas ADRs [0040](0040-avisos-grupo-obrigatorio-e-resumo-automatico.md) e
  [0043](0043-bibliotecas-de-formulario.md), com bibliotecas de formulário
- Data: 2026-12-30

## Contexto

`Field required` já impedia o envio de um campo vazio, mas quem avisava era o balão do navegador: no idioma do
navegador, sem borda de erro, sem `aria-invalid` e sem o `FieldError`. Para mostrar o próprio texto, cada tela
precisava de `noValidate`, um estado por campo e a mesma verificação que o navegador já faz. O `DatePicker` era a
exceção (ADR 0038).

Uma bateria de testes com todos os controles também achou um caso pior: um campo obrigatório dentro de uma aba escondida
ou de uma seção fechada impedia o envio **sem dizer nada**. O navegador não consegue focar o que não está na tela.

## Decisão

1. **O navegador verifica; a aplicação escreve a mensagem.** `FieldError` recebe `when`:

   ```tsx
   <Field required>
     <Label>E-mail</Label>
     <Input type="email" />
     <FieldError when="missing">Digite o seu e-mail.</FieldError>
     <FieldError when="invalid">Digite um e-mail completo, como nome@exemplo.com.</FieldError>
   </Field>
   ```

   `missing` é o campo obrigatório vazio. `invalid` é todo o resto que o navegador conhece: `type`, `minLength`, `min`,
   `max`, `step` e `pattern`.

2. **Vale igual para todos os controles:** `Input`, `Textarea`, `Select`, `Combobox`, `DatePicker`, `Checkbox`, `Switch` e
   `RadioGroup`, onde o `FieldError` fica no grupo. O `DatePicker` continua com a própria mensagem para o que não é data.
3. **O erro aparece ao enviar, ou ao sair de um campo com algo errado.** Passar por um campo vazio não é um erro ainda.
   Ele some assim que é corrigido, quando a aplicação preenche o campo ou quando o formulário é limpo.
4. **Sem o balão do navegador,** o foco vai para o primeiro campo com erro, como antes.
5. **Uma mensagem por vez.** `FieldError` sem `when` continua seguindo o `invalid` do `Field`, para o que só a aplicação
   sabe, como um nome já em uso. Ele espera enquanto o navegador ainda recusa o valor.
6. **Sem `when`, nada muda.** O balão do navegador continua, e o que já existe não precisa ser alterado.
7. **Um erro fora da tela aparece.** `TabPanel` abre a aba e `AccordionItem` abre a seção quando o primeiro campo com erro
   está ali, com ou sem `when`.
8. **A mensagem espera o clique terminar.** Ao sair do campo apertando um botão, ela empurraria o botão e o clique se
   perderia. Isso também acontecia no `DatePicker`.
9. **Um grupo desabilitado desabilita tudo dentro dele,** mesmo um `Field` com `disabled={false}`, porque é o que o
   navegador faz.
10. **Valor inesperado não quebra a tela.** Número que não é número conta como zero, uma página ou aba que não existe tem um
    caminho de volta, e um limite de data vazio é nenhum limite.

## Alternativas consideradas

- **Regras em JavaScript no `Field`** (`validate={...}`)**:** seria uma biblioteca de formulários. Quem usa uma continua com
  `invalid`.
- **Um `FieldError` por motivo do navegador** (`tooShort`, `typeMismatch`...): são dez nomes para decorar, e um campo raramente
  precisa de mais de duas mensagens. Dá para acrescentar depois sem quebrar nada.
- **Mostrar o texto do navegador dentro do `FieldError`:** o idioma e o tom continuariam fora do controle da página.
- **Acusar o campo vazio ao passar por ele:** quem usa o teclado veria a tela ficar vermelha antes de preencher.
- **Ouvir os eventos direto no elemento:** a tela era desenhada antes do `onChange` do React, e a primeira letra digitada em um
  campo controlado se perdia.

## Consequências

- `form.checkValidity()` mostra os erros e leva o foco para o primeiro. Para só consultar, por exemplo ao desabilitar um
  botão, use `form.matches(':valid')`.
- Um campo em uma seção que acabou de abrir só aceita o foco quando a abertura começa, e em um aparelho lento isso leva mais
  quadros. O foco é tentado a cada quadro, por até 1 segundo, e desiste se a pessoa for para outro lugar.
- Com `noValidate`, nada é verificado no envio. A aplicação chama `form.checkValidity()`.
- O `id` do campo vai no `Field`, e não no controle: com um `id` próprio no controle, a mensagem não aparece e o balão
  do navegador volta.
- “Escolha ao menos uma” em um grupo de `Checkbox` não existe no navegador: ver a ADR 0040.
- O navegador aceita `a@b` como e-mail e espaços como texto. Uma regra mais forte usa `pattern`.
- O servidor também precisa verificar.
- Não testado com leitor de tela nem em celular real.
