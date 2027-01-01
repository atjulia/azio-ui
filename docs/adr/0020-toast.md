# 0020 — Toast

- Status: Aceita, revista em parte pela [ADR 0048](0048-toast-dentro-do-dialogo.md),
  com um diálogo aberto, e pela [ADR 0050](0050-tempo-do-toast.md), no tempo
- Data: 2026-12-23

## Contexto

Mensagens temporárias confirmam uma ação sem interromper. Os riscos são conhecidos: sumir antes de
serem lidas, não chegar ao leitor de tela e esconder uma ação que a pessoa ainda queria usar.

## Decisão

1. **`toast()` é uma função, e o `Toaster` fica uma vez na raiz.** Pode ser chamada fora de
   componentes, sem contexto nem hook. A mensagem é só texto.
2. **Some em 6 s, exceto quando tem uma ação.** A contagem para com o ponteiro ou o foco nos Toasts
   e com a aba do navegador oculta, e depois recomeça do zero.
3. **Empilhados, com o mais novo na frente.** Dos anteriores, só a borda de dois aparece. O ponteiro, o
   foco ou um toque abre a pilha e para a contagem. Nenhum espera a vez: a mensagem mais recente está
   sempre visível.
4. **Embaixo, no fim, por padrão,** com `position` para mudar. Em telas estreitas, na largura toda.
5. **O anúncio é separado do que se vê.** Uma região `role="status"`, presente desde o início, recebe
   só o texto. A lista visível é uma região com nome, para ser encontrada depois.
6. **Nunca tira o foco.** Esc fecha o Toast que tem o foco, que segue para outro Toast ou volta para
   onde estava.
7. **`popover="manual"`** (ADR 0013) põe os Toasts acima de tudo, inclusive de diálogos.

## Alternativas consideradas

- **Sonner:** usado pelo shadcn e bem feito, mas é uma dependência para algo pequeno, com visual e
  regras de tempo próprios.
- **Provider e hook `useToast`:** permite várias listas, mas não funciona fora de componentes.
- **Lista com até 3 e fila:** foi a primeira versão. Em ações seguidas, ocupava a tela, e a mensagem mais
  recente podia chegar atrasada.
- **No alto, no fim, por padrão:** foi a primeira versão. Na tela de exemplo da época, cobria por
  6 s a ação principal da página, que costuma ficar nesse canto.
- **Todos somem:** quem lê devagar perderia a ação (WCAG 2.2.1).

## Consequências

- Os textos `label` e `closeLabel` são obrigatórios: o Azio não traz textos em nenhum idioma.
- Com um diálogo modal aberto, o navegador bloqueia o resto da página: o Toast aparece, mas não é
  clicável nem anunciado. Dentro de um diálogo, use `Alert`.
- Não há animação de saída nem gesto de arrastar para fechar.
