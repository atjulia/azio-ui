# 0035 — Calendar e DatePicker

- Status: Aceita, revista em parte pela [ADR 0038](0038-validacao-do-datepicker.md)
- Data: 2026-12-30

## Contexto

O campo de data do navegador escreve a data no idioma do navegador, não no da página: `12/29/2026` em uma página em
português. Também não recusa dias específicos, e o calendário não segue o tema.

## Decisão

1. **Componentes próprios, sem dependência.** O calendário usa o `Popover` (ADR 0013), e o navegador (`Intl`) dá os
   nomes dos meses e dos dias.
2. **O valor é um texto `AAAA-MM-DD`,** como no campo nativo. Sem hora nem fuso, o dia não muda ao salvar e ler.
3. **A data pode ser digitada.** O campo é de texto e aceita `29/12/2026`, `29-12-2026` e `29122026`, na ordem do idioma.
   O ano precisa de quatro dígitos: com dois, `29/12/20` já seria uma data no caminho para `29/12/2026`.
4. **O que não é data vira `null`, e o texto fica.** Assim a aplicação separa "vazio" de "inválido", e a pessoa corrige
   em vez de começar de novo. Em um formulário, o texto é enviado como foi digitado, para o servidor recusar.
5. **Digitar não é bloqueado pelos limites.** Quem explica o erro é a aplicação, que precisa do valor para isso.
6. **`locale` é obrigatório.** O padrão seria o idioma do servidor em um lugar e o do navegador no outro.
7. **O teclado segue o padrão da WAI-ARIA para calendários.** Dias recusados recebem o foco, para não travar o caminho.
   Cada dia é um botão dentro da célula, com a data completa como nome.
8. **Sempre seis semanas,** para a altura não mudar de um mês para o outro. Os dias dos meses vizinhos podem ser
   escolhidos.
9. **O dia escolhido usa `text.accent` como fundo.** `bg.accent` não tem contraste para texto pequeno no tema escuro.
10. **As setas de anterior e próximo ficam em `utils/Arrow.tsx`** e acompanham a direção do texto. O `Carousel` passou a
    usá-las: da direita para a esquerda, as dele apontavam para dentro.

## Alternativas consideradas

- **`react-day-picker`, como no shadcn:** 23 KB comprimidos, contra menos de 3 KB dos componentes próprios. Todo o
  JavaScript do Azio tem 22 KB.
- **Estilizar o `<input type="date">`:** o formato e o calendário continuam sendo os do navegador.
- **Um campo para cada parte da data:** bom com teclado, mas ruim para colar uma data e mais complexo no celular.
- **Objeto `Date` como valor:** tem hora e fuso, e é a origem comum do erro de um dia a menos.

## Consequências

- Só o calendário gregoriano, com algarismos de 0 a 9 em todos os idiomas.
- Para ir a um ano distante, é preciso digitar ou usar Shift + Page Up. Escolher o ano em uma lista fica para quando
  houver necessidade.
- Intervalo de datas e hora ficam para depois.
- Não testado com leitor de tela nem em celular real.
