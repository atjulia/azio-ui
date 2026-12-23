# 0017 — Componentes de status: Alert, Badge e Spinner

- Status: Aceita
- Data: 2026-12-23

## Contexto

Faltavam componentes para comunicar situação: uma mensagem na página, a situação de um item e uma
espera. Neles, a cor tende a virar o único sinal, e os anúncios do leitor de tela costumam ser
usados demais ou não funcionar.

## Decisão

1. **Quatro variantes, iguais em Alert e Badge:** `neutral`, `success`, `warning` e `danger`, com
   fundo tingido como na ação de perigo (ADR 0015). Não há `info`: o azul continua reservado a
   seleção, foco e link (ADR 0011), e a informação comum usa `neutral`.
2. **A cor nunca é o único sinal.** O Alert tem um ícone por variante; o Badge depende do texto.
3. **Nenhum deles anuncia sozinho.** `role="status"` só é confiável se o elemento já existia antes
   da mudança, e quem sabe disso é a aplicação. `role="alert"` fica para problemas urgentes.
4. **O Spinner segue o texto ao redor** em tamanho e cor, sem props para isso. Com
   `prefers-reduced-motion`, o giro vira uma variação de opacidade.

## Alternativas consideradas

- **`role="alert"` embutido no Alert:** interrompe a leitura até em mensagens comuns.
- **Variante `info` azul:** é o costume, mas confundiria com seleção e link.
- **Ícone configurável no Alert:** sem pedido real por enquanto.

## Consequências

- Mensagens temporárias (Toast) não são cobertas: exigem uma região de anúncio própria e regras de
  tempo.
- O estado de carregamento do Button fica para depois: precisa manter o foco e bloquear o reenvio.
