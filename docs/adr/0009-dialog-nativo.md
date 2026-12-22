# 0009 — Dialog sobre o `<dialog>` nativo

- Status: Aceita
- Data: 2026-12-22

## Contexto

O Dialog é o primeiro componente complexo do Azio. A ADR 0005 deixou para este momento a escolha
entre implementação própria, React Aria e Radix.

## Decisão

1. **`<dialog>` nativo com `showModal()`.** O navegador cuida de prender o foco, tornar a página ao
   fundo inerte, fechar com Esc, devolver o foco ao fechar e exibir acima de tudo, sem portal nem
   `z-index`.

2. **A API segue o elemento.** `onClose`, `onCancel` e `closedby` têm o nome e o sentido do HTML.
   `open` controla o modal; sem ele, o estado fica no DOM e abre-se com `ref.current.showModal()`.
   `onClose` só é chamado quando quem fecha é a pessoa.

3. **Fecha com Esc, mas não com clique no fundo** (`closedby="closerequest"`, o padrão do HTML para
   modais). Um clique acidental não descarta um formulário. Quem quiser o clique usa `any`.

4. **Exports nomeados**, como na ADR 0007: `DialogTitle` e `DialogDescription` dão nome e descrição,
   `DialogClose` fecha, `DialogActions` alinha os botões.

5. **Ações fixas no rodapé.** O foco inicial vai para o primeiro elemento focável. Em texto longo,
   esse elemento é um botão no fim, e o diálogo abriria rolado até embaixo.

6. **Animação só com CSS** (`@starting-style` e `allow-discrete`). Navegadores sem suporte abrem e
   fecham sem animação.

## Alternativas consideradas

- **React Aria:** acessibilidade muito testada, mas é uma dependência grande para o que o navegador
  já faz aqui. Continua candidata para o Combobox, que não tem equivalente nativo.
- **Radix:** composição parecida com a nossa, com o mesmo custo de dependência.
- **Fechar no clique do fundo por padrão:** comum em outras bibliotecas, mas causa perda de dados.

## Consequências

- O conteúdo continua montado com o diálogo fechado. Para reiniciar um formulário a cada abertura,
  troque a `key` do conteúdo.
- O `autoFocus` do React não funciona aqui: ele age na montagem, quando o diálogo está fechado. A
  ordem no DOM define o foco inicial.
- O `Dialog` deve ficar fora de um `<form>`: o HTML não permite formulários aninhados.
- Travar a rolagem esconde a barra da página, o que pode deslocar o conteúdo em sistemas com barra
  de rolagem fixa.
- `useClosedByFallback` cobre navegadores sem `closedby` e deve ser removido quando não for preciso.
- O jsdom não implementa `showModal`. Os testes unitários usam um substituto mínimo, e o
  comportamento nativo é conferido no navegador. Automatizar isso (Vitest browser mode) exige uma
  dependência nova e fica para decisão própria.
