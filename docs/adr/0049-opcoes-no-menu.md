# 0049 — Opções no Menu

- Status: Aceita
- Data: 2027-01-01

## Contexto

A ADR 0013 deixou itens marcáveis fora do `Menu` até haver uso real. Apareceram dois: trocar a situação de um projeto e o tema, no
menu da conta. Nos dois, a escolha vale na hora e divide o lugar com ações. `Select` e `RadioGroup` são campos de formulário.

## Decisão

1. **`MenuRadioGroup` e `MenuRadioItem`**, com os papéis `group` e `menuitemradio`. O leitor de tela diz qual é a opção atual.
2. **Só controlado,** com `value` e `onValueChange`, como no `RadioGroup`. `null` é nenhuma.
3. **Escolher fecha o menu,** como uma ação. `event.preventDefault()` no `onClick` o mantém aberto. Escolher a opção atual só fecha.
4. **Pelo teclado, o menu abre na opção atual** quando começa com opções, como em um `Select`. Se começa com uma ação, abre nela.
5. **A marca fica no fim da linha,** como no `Select` e no `Combobox`. Os textos do menu inteiro continuam alinhados.
6. **`label` mostra o que as opções mudam e dá nome ao grupo.** Quando só há opções no menu, o botão já diz isso.

## Alternativas consideradas

- **`aria-checked` no `MenuItem`:** deixaria com a aplicação o papel, o grupo e a regra de uma só marcada.
- **`defaultValue`:** um menu não é enviado em um formulário, e o valor sempre muda algo na aplicação.

## Consequências

- Itens que ligam e desligam (`menuitemcheckbox`) e submenus continuam de fora até haver uso real.
