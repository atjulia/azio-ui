# 0038 — Validação do DatePicker

- Status: Aceita, revista em parte pela [ADR 0039](0039-validacao-dos-campos.md)
- Data: 2026-12-30

## Contexto

A ADR 0035 deixava o texto errado no campo e o aviso com a aplicação. Na prática, `40000000` ficava lá sem nenhum sinal,
e cada tela teria de repetir a mesma verificação. O formato também dependia de um texto de ajuda embaixo do campo.

## Decisão

1. **O `DatePicker` valida e mostra o erro.** Os textos são da aplicação: `invalidMessage`, obrigatória, para o que não é
   data, e `unavailableMessage` para uma data fora de `min` e `max` ou recusada por `isDateDisabled`.
2. **O erro só aparece ao sair do campo ou ao enviar o formulário.** No meio da digitação, toda data está incompleta. Ele
   some assim que a data fica válida ou o campo fica vazio.
3. **O navegador não envia o formulário com uma data inválida** (`setCustomValidity`), como no campo nativo. Com
   `noValidate`, a aplicação chama `form.checkValidity()`, que também mostra o erro.
4. **Só entram números e separadores,** e os separadores aparecem sozinhos: `2912` vira `29/12`. Isso vale para quem digita
   no fim do texto. No meio, eles mudariam de lugar o que a pessoa está corrigindo.
5. **O formato é o `placeholder`,** no idioma da página: `dd/mm/aaaa`, `mm/dd/yyyy`. As letras vêm do navegador (`Intl`).
   Onde as iniciais se repetem, como em árabe, aparecem os nomes inteiros.
6. **O texto de ajuda só aparece com `description`.** O `FieldDescription` continua funcionando.
7. **`className` e `style` vão para o contêiner,** que agora inclui o texto de ajuda e o erro.

Continuam valendo da ADR 0035: o valor é `null` quando não há data, a aplicação recebe a data digitada mesmo fora dos
limites, e o servidor também precisa verificar.

## Alternativas consideradas

- **Impedir de digitar `40` como dia:** quem erra um número não entende por que o teclado parou, e colar uma data
  falharia em silêncio.
- **Trocar para a data válida mais próxima:** salvaria uma data que ninguém escolheu.
- **Mostrar o erro com o `FieldError`:** o `Field` teria de conhecer a regra do campo, e o `DatePicker` também funciona
  sem ele.
- **Biblioteca de máscara:** a parte necessária são cerca de 30 linhas.

## Consequências

- Um dia ou mês de um algarismo precisa do separador: `1/2/2026`. Sem ele, `122026` é lido como `12/20/26`.
- O `placeholder` some ao digitar. Uma regra que a pessoa precisa consultar vai em `description`.
- Ao enviar, o navegador também mostra o próprio balão com a mesma mensagem, como em qualquer campo.
- Não testado com leitor de tela nem em celular real.
