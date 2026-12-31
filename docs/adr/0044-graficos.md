# 0044 — Gráficos: barras, rosca e anéis de metas

- Status: Aceita
- Data: 2026-12-30

## Contexto

Painéis pedem mais do que números e barras de progresso: comparar dias, ver como um todo se divide e acompanhar várias metas
juntas. A referência visual tem barras largas com fundo, anéis de pontas redondas e uma legenda que também mostra os valores.

## Decisão

1. **Três componentes, um para cada pergunta:**
   - `BarChart`: quanto foi em cada dia ou em cada item.
   - `DonutChart`: como um todo se divide.
   - `ProgressRings`: quanto falta para cada meta, com um anel para cada uma.
2. **Sem biblioteca.** As barras são HTML e CSS, e os anéis são círculos em SVG.
3. **O desenho é para os olhos, e os textos, para todos.** Cada gráfico é uma `<figure>` com nome, e os dados são uma `<dl>` com
   nomes e valores. O leitor de tela lê a lista e ignora o desenho. `legend="hidden"` e `hideValues` só tiram os textos da tela.
4. **`valueText` é obrigatório,** como em `ProgressRing`: a aplicação sabe a unidade e o idioma.
5. **As pontas redondas ficam dentro da medida.** No SVG, elas passam do fim da linha, e 90% pareceria completo. Um valor
   pequeno aparece pelo menos como um ponto, e zero não aparece.
6. **As cores seguem uma ordem calculada:** azul, verde-água, laranja, rosa, roxo e verde. De 2 a 6 partes, as vizinhas são diferentes
   também para quem não distingue vermelho de verde, nos dois temas. Um teste refaz essa conta. Acima de 6, o console avisa.
7. **Uma cor nova de categoria, `purple`.** Sem ela, a sexta cor ficaria parecida com a vizinha: ciano, verde-água e verde são
   próximas demais.
8. **O mouse sobre uma parte, ou sobre o nome dela, apaga as outras.** É um reforço: nada depende disso.
9. **Sem animação ao entrar** (ADR 0021). A mudança de um valor é animada.
10. **Nas barras, o valor aparece sempre que cabe.** Quando não cabe, aparece com o mouse ou o toque. Com mais de 12 barras, só
    alguns nomes ficam na tela. Um nome comprido é cortado, e aparece inteiro junto do valor, sem sair do gráfico.
11. **Um valor acima de `max` aumenta o topo das barras.** Cortado, 10 e 16 pareceriam iguais. Nos anéis, passar da meta continua
    sendo um anel completo.
12. **O que não dá para desenhar conta como zero:** negativo, `NaN` e `Infinity`, comum em uma divisão por zero.
13. **Com algo no meio, os anéis afinam** para deixar espaço.

## Alternativas consideradas

- **Recharts, Visx ou Chart.js:** resolvem muito mais tipos, com dezenas de kB e acessibilidade por nossa conta. Voltam à conversa se
  aparecer a necessidade de linhas, eixos e zoom.
- **Um só `Chart` com `type`:** cada tipo tem dados e limites próprios, e quem usa um levaria todos.
- **Cores mais vivas, como na referência:** o verde-limão e o ciano claro não têm contraste de 3:1 no tema claro.
- **Barras que recebem o foco:** seriam muitas paradas do Tab em algo que não faz nada. Os valores já estão em texto.

## Consequências

- Não há linha do tempo, barras empilhadas, eixo com escala nem valores negativos.
- Rosca é ruim para comparar partes parecidas. A story `WhenNotToUse` mostra isso e indica `BarChart`.
- Quando a lista muda, `color` em cada item mantém a cor de cada um.
- O `CategoryColor` ganhou `purple` em todos os componentes que o aceitam.
- Não testado com leitor de tela nem em celular real.
