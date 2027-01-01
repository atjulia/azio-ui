# 0048 — Toast dentro do diálogo aberto

- Status: Aceita
- Data: 2027-01-01

## Contexto

Com um diálogo modal aberto, o navegador bloqueia tudo o que está fora dele. O Toast aparecia na frente, mas não recebia clique
nem foco, e o leitor de tela não o anunciava (ADR 0020). "Desfazer", a ação mais comum em um Toast, não funcionava dentro de um
`Drawer`.

## Decisão

1. **Os Toasts vão para dentro do diálogo modal da frente** e voltam quando ele fecha. É a única forma: nada fora do diálogo escapa
   do bloqueio. Vale para qualquer `<dialog>` modal da página, e a aplicação não precisa fazer nada.
2. **Mudam de lugar sem montar de novo.** O conteúdo fica em um elemento à parte, por um portal do React, e é esse elemento que
   muda. A contagem continua, e a animação de entrada não se repete.
3. **Um `MutationObserver` no atributo `open`** percebe a abertura e o fechamento. A região de anúncio precisa estar no diálogo
   antes da mensagem, e por isso não dá para esperar o próximo Toast.
4. **Esc com o foco em um Toast fecha só o Toast.** O diálogo continua aberto.
5. **No `Drawer`, ficam acima do rodapé.** Agora que recebem cliques, cobririam os botões. A posição vem da âncora CSS; em um
   navegador sem ela, ficam na borda.

## Alternativas consideradas

- **Um lugar para Toasts dentro do `Dialog`:** não serviria a diálogos de fora do Azio, e duas listas teriam de se combinar.
- **Trocar o destino do portal:** o React monta tudo de novo. A contagem recomeçaria, e a animação se repetiria.
- **Mover o elemento sem portal:** em um diálogo criado em outro ponto da página, os cliques não chegariam ao React.
- **Os eventos `toggle` do `<dialog>`:** mais diretos, mas recentes demais.
- **Recomendar `Alert` dentro do diálogo:** era a orientação anterior. Continua valendo para o que precisa ser resolvido ali.

## Consequências

- No HTML do servidor, o `Toaster` é só um lugar vazio. O conteúdo aparece no navegador, onde há Toasts para mostrar.
- `react-dom`, que já era exigido, passa a ser usado pelo pacote.
- Em um `Dialog` alto em tela estreita, o Toast pode cobrir os botões até ser fechado.
- Dentro do diálogo, os Toasts herdam o tema dele.
