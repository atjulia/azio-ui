# 0011 — Linguagem visual: Camada neutra

- Status: Aceita, revista em parte pelas ADRs [0022](0022-superficie-flutuante.md) e [0051](0051-cor-principal.md)
- Data: 2026-12-22

## Contexto

O visual inicial (azul, raio de 6 px, bordas) ficava no centro do que a maioria dos sistemas faz e
não dava identidade ao Azio. O benchmark comparou 12 sistemas e as referências escolhidas para o
projeto: shadcn/ui (a preferida), Ant Design, beUI e HeroUI. O objetivo é partir da contenção do
shadcn sem virar uma cópia dele.

## Decisão

Do shadcn vêm a base de cinzas, a ação principal quase preta e os cantos arredondados. O que é
próprio do Azio são quatro regras:

1. **Neutro age, azul informa.** `color.bg.action` (quase preto no claro, quase branco no escuro) é
   o que a pessoa pode fazer. `color.*.accent` (azul) é o que está selecionado, focado ou é link. Um
   botão nunca usa `accent`; um controle marcado nunca usa `action`.
2. **Profundidade é tom, não sombra.** `canvas`, `surface` e `subtle` separam planos. Não há tokens
   de sombra. O que flutua usa borda e, se for modal, película.
3. **O escolhido ganha um tom.** A opção marcada de um grupo recebe fundo `subtle`, além da marca. O
   tom nunca é o único sinal.
4. **Todo campo tem contorno visível.** A borda de controle passa em 3:1 nas três superfícies.

Forma: raio de 6 px em marcações, 12 px em controles e 20 px em contêineres. Movimento: 120 ms para
estado e 160 ms para posição, com `easing.standard`; o botão recua a 97% ao ser pressionado, menos
com `prefers-reduced-motion`. Fonte: a do sistema; cada aplicação pode trocar
`--azio-font-family-sans`.

## Alternativas consideradas

- **Camada com neutros quentes e verde-petróleo:** mais calor e cor de marca, menos neutra.
- **Traço (linhas finas, raio de 2 px):** boa para telas densas, próxima demais do visual anterior.
- **Impulso (pílula e verde-limão):** a mais marcante e a que mais cansaria com o tempo.
- **Fonte própria (Geist, Inter):** ajuda na identidade, mas todo consumidor pagaria o peso.

## Consequências

- Sem cor de marca no botão, a identidade depende de seguir as quatro regras com disciplina.
- `color.bg.accent` deixou de ser a cor do botão. Para usar uma cor de marca, sobrescreva
  `color.bg.action` (com `hover` e `active`) e `color.text.onAction`.
- Superfícies vizinhas têm pouco contraste entre si, de propósito. Quando a separação for
  informação, use borda ou texto.
- Tooltip e Menu vão flutuar sem sombra. Se a borda não bastar, a regra 2 será revista em outra ADR.
