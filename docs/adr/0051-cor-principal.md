# 0051 — Cor principal do Azio

- Status: Aceita
- Data: 2027-01-01

## Contexto

O botão principal era quase preto, e o azul marcava seleção, foco e links (ADR 0011). O visual ficava próximo do
shadcn/ui, e o Azio não tinha uma cor sua. A cor escolhida para ele é `#bdf36b`, um verde-lima vivo.

Ela é muito clara. Com o texto escuro do Azio, tem 14:1 de contraste, e o mesmo vale para ela sobre os fundos do tema
escuro. Com o branco, tem 1,3:1: não serve como texto em fundo claro nem recebe texto branco.

## Decisão

1. **Escala `lime`,** gerada em OKLCH com o mesmo matiz. O passo 300 é a cor exata.
2. **`action` usa a cor exata nos dois temas,** com texto escuro. Hover e pressionado escurecem.
3. **`accent` usa a mesma escala.** No tema escuro, é a cor exata, com a marca escura. No claro, é o passo 700, um
   verde-oliva que passa em 4,5:1 como texto e recebe a marca branca.
4. **`action` e `accent` continuam separados:** um botão nunca usa `accent`, e um controle marcado nunca usa `action`. A
   aplicação ainda pode trocar cada um.
5. **`createThemeCss({ accent })` passa a declarar `text.onAccent`,** sempre branco. Sem isso, um tema próprio herdaria
   a marca escura do tema escuro.
6. **As categorias não mudam.** O azul continua em etiquetas e gráficos, onde só separa assuntos.

## Alternativas consideradas

- **Roxo (`#6048f5`) no claro e lima no escuro:** as duas cores ficariam exatas em tudo, mas a marca teria uma cor por
  tema.
- **Só o roxo:** links e seleção teriam de clarear no tema escuro.
- **Verde-sálvia (`#8ca6a0`):** mais discreto, com menos contraste no botão (7:1) e no tema escuro.
- **Trocar só o azul e manter o botão preto:** no tema claro, a cor exata não apareceria em componente nenhum.

## Consequências

- Muda o visual de quem usa as cores padrão. O changeset traz o tema que mantém as anteriores.
- O sucesso também é verde. Ele nunca depende só da cor: tem ícone ou texto.
- O botão principal tem 1,2:1 com a página clara. O texto é o que o identifica, como o WCAG permite.
