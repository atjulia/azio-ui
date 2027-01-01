# 0013 — Tooltip e Menu com Popover API e âncora CSS

- Status: Aceita, revista em parte pela [ADR 0022](0022-superficie-flutuante.md) e completada pela
  [ADR 0049](0049-opcoes-no-menu.md): opções no `Menu`
- Data: 2026-12-22

## Contexto

Tooltip e Menu precisam aparecer acima de tudo e ficar junto de quem os abriu, mesmo com rolagem e
perto das bordas. Isso costumava exigir portal, `z-index` e uma biblioteca de posição. A Popover API
está em todos os navegadores desde janeiro de 2025; o posicionamento por âncora, só desde dezembro
de 2026.

## Decisão

1. **`popover` nativo.** O navegador cuida da camada superior e, no Menu (`popover="auto"`), de
   fechar com Esc e com clique fora. O Tooltip usa `popover="manual"`, para não fechar um menu.

2. **Posição em CSS, com âncora implícita.** Quem abre a camada é a âncora: nada de `anchor-name`, e
   um botão pode ter Tooltip e Menu ao mesmo tempo. `position-try-fallbacks` inverte o lado quando
   não cabe.

3. **`trackPosition` cobre o que o CSS não cobre:** navegadores sem `position-area` completo (antes
   do Chrome 144, Firefox 148 e Safari 26) e um defeito do Firefox 162 quando `dir="rtl"` vale só
   para um trecho da página. São cerca de 80 linhas, testadas com os mesmos casos do CSS.

4. **Menu segue o padrão _menu button_ do APG:** setas com volta, Home, End, busca por digitação, Tab
   que fecha e segue. Aberto pelo teclado, o foco vai para um item; pelo ponteiro, para a lista. Item
   desabilitado continua alcançável, para ser descoberto.

5. **Tooltip atende ao WCAG 1.4.13:** Esc fecha, o ponteiro pode ir até ele, e ele não some sozinho.
   Não aparece no toque, então nunca pode ter informação indispensável. `type="label"` dá nome a
   botões só com ícone.

6. **O Tooltip usa `cloneElement`** no único filho. É a exceção à ADR 0004, porque ele precisa
   funcionar com qualquer elemento focável sem criar um contêiner no layout.

7. **Sem sombra, como na ADR 0011.** O Menu usa `border.strong`; o Tooltip, o fundo `bg.inverse`.

## Alternativas consideradas

- **Floating UI:** resolve a posição em qualquer navegador, por 8 a 31 kB. Volta à mesa se um caso
  real falhar.
- **`interestfor`** (hover e foco declarativos): não existe em Firefox e Safari.
- **`popover="hint"`** no Tooltip: recente demais, e ainda exigiria os mesmos eventos.
- **React Aria ou Radix:** dependência grande para o que o navegador já faz. React Aria segue
  candidata para o Combobox.

## Consequências

- Submenus, itens marcáveis e links no Menu ficaram de fora até haver uso real.
- `disabled` no botão impede o Tooltip: sem foco nem eventos, não há como abri-lo.
- Se não couber em nenhum lado, o navegador desloca o menu, que pode cobrir o botão.
- Sem JavaScript, o Menu abre e fecha, mas sem a navegação por setas.
- O jsdom não implementa popover. Os testes unitários cobrem só a marcação.
