# 0050 — Todo Toast some em 5 segundos

- Status: Aceita
- Data: 2027-01-01

## Contexto

Pela ADR 0020, um Toast com ação ficava na tela até ser fechado. No uso, isso pesa: quem não quer desfazer precisa fechar cada
aviso, e eles se acumulam, agora também dentro dos diálogos (ADR 0048).

## Decisão

1. **Todo Toast some em 5 s, com ou sem ação.** Antes eram 6 s, e só sem ação.
2. **A contagem continua parando** com o ponteiro ou o foco nos Toasts e com a aba oculta, e depois recomeça do zero.
3. **`persistent` mantém o Toast até ser fechado,** para o que a pessoa não pode perder.

## Alternativas consideradas

- **Manter os que têm ação:** é o mais seguro para quem lê devagar, mas foi o que incomodou.
- **Um tempo maior com ação, como 10 s:** duas regras para lembrar, e o aviso ainda ficaria no caminho.
- **Uma prop `duration`:** cada tela acabaria com um tempo diferente. Ou some no tempo de sempre, ou fica.

## Consequências

- Quem usa teclado, leitor de tela ou lê devagar pode não chegar à ação a tempo (WCAG 2.2.1). O que ela faz precisa existir em outro
  lugar da tela. Se não existir, use `persistent`.
- Quem dependia de o Toast com ação ficar na tela precisa passar `persistent`.
