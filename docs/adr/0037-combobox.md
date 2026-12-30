# 0037 — Combobox

- Status: Aceita, completada pela [ADR 0042](0042-limite-todas-e-criar-no-combobox.md)
- Data: 2026-12-30

## Contexto

O `Select` é nativo e não filtra. Com dezenas de clientes ou cidades, achar uma opção depende de rolar a lista.

## Decisão

1. **Um campo de texto com uma lista, no padrão "combobox" da WAI-ARIA.** O foco fica sempre no campo, e
   `aria-activedescendant` diz qual opção está destacada.
2. **Só aceita o que está na lista.** O valor é o `value` da opção, ou `''`. Texto livre é um `Input`.
3. **As opções são dados, não filhos.** A busca precisa do texto de cada uma. Os campos são os mesmos do `CommandPalette`:
   `label`, `description`, `icon` e `keywords`. Podem vir em grupos.
4. **A busca ignora acentos, maiúsculas e a ordem das palavras,** como na busca rápida. O primeiro resultado já fica
   destacado.
5. **Enter e Tab escolhem a opção destacada.** Quem preenche muitos formulários digita três letras e segue em frente. O
   Tab não confirma uma opção só porque o mouse passou por cima.
6. **Ao sair de outra forma, o texto volta para a escolha.** Há duas exceções: o nome completo de uma opção a escolhe, e o
   campo vazio desfaz a escolha. No `DatePicker`, o texto errado fica (ADR 0035), porque uma data pode ser corrigida; aqui,
   um pedaço de nome não vale nada fora da lista.
7. **Enter com a lista aberta nunca envia o formulário,** nem sem resultados. Esc fecha a lista antes do diálogo.
8. **A lista é um `popover` manual,** e não automático: um clique no próprio campo a fecharia. Sua altura cabe no maior lado
   livre da tela, para nunca cobrir o que está sendo digitado.
9. **`onQueryChange` passa a busca para a aplicação.** Com `loadingMessage`, os resultados antigos continuam na tela, mas o
   Enter não os escolhe.
10. **O botão da seta é só para o mouse.** O teclado tem as setas, e o leitor de tela abre a lista pelo campo.

Com `multiple`:

11. **O valor é uma lista de textos,** e os tipos separam os dois modos. Em um formulário, vai um `name` para cada opção, como
    no `<select multiple>`. `required` vale pelas escolhidas, e não pelo texto da busca.
12. **As escolhidas aparecem dentro do campo,** na ordem da escolha. O campo cresce em vez de esconder o resto em um "+3".
13. **A lista fica aberta e a busca é limpa a cada escolha,** para digitar a próxima. Escolher de novo remove.
14. **Tab só acrescenta.** A opção destacada pode ser a que acabou de ser removida, e sair do campo não pode desfazer nada.
15. **O campo é uma parada só no Tab.** Os botões de remover são para o mouse e o leitor de tela; o teclado tem a lista e o
    Backspace, que remove a última com o campo vazio. Segurar a tecla para apagar o texto não chega às escolhidas.
16. **A quantidade é anunciada a cada mudança** (`chosenMessage`), e os nomes são a descrição do campo.

## Alternativas consideradas

- **Botão que abre uma lista com busca, como no shadcn:** um passo a mais para digitar, e o nome do campo e o do botão se
  misturam no leitor de tela.
- **`<datalist>` nativo:** aceita qualquer texto, não segue o tema e muda muito de um navegador para outro.
- **Biblioteca pronta (Base UI, Downshift, React Aria):** o `popover` nativo e a busca já existiam aqui.
- **Um componente só para a escolha múltipla:** a lista, a busca e quase todo o teclado são os mesmos.
- **Mostrar só parte das linhas em listas enormes:** complexo com leitor de tela. Com milhares de opções, use
  `onQueryChange`.

## Consequências

- Criar uma opção nova, limitar a quantidade e um "selecionar todas" estão na ADR 0042.
- Com `multiple`, a lista desce quando o campo ganha uma linha.
- A opção que já começa escolhida precisa estar em `options`, mesmo com busca no servidor. Sem isso, o campo
  aparece vazio, ou com o `value` no lugar do nome quando há `multiple`.
- Não testado com leitor de tela nem em celular real.
