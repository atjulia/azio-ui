# 0022 — Superfície flutuante com sombra suave

- Status: Aceita
- Data: 2026-12-28

## Contexto

Menu e Toast flutuavam só com a borda `border.strong`, a mesma dos campos. O resultado era marcado e
datado, e a ADR 0011 já previa rever a regra se a borda não bastasse. A lista aberta do Select tinha o
visual do sistema, diferente do Menu.

As referências do projeto resolvem de forma parecida: o shadcn/ui usa um contorno de 10% da cor do
texto e sombra média; o HeroUI, só sombra e cantos maiores; o Ant Design, três sombras bem claras; o
Sonner, borda clara e sombra de 10%.

## Decisão

Revê a regra 2 da ADR 0011, o item 7 da ADR 0013 e o item 1 da ADR 0014.

1. **Só o que flutua sobre a página tem sombra:** Menu, lista do Select e Toast. O resto continua
   separado por tom. O Dialog já tem a película, e o Tooltip, o fundo invertido.
2. **Três tokens semânticos:** `color.bg.floating`, `color.border.floating` (translúcido) e
   `shadow.floating`. No tema escuro, a superfície é mais clara que a página, porque ali a sombra quase
   não aparece.
3. **A borda flutuante é decorativa.** Não chega a 3:1 e não pode contornar um controle. Quem identifica
   os itens é o texto, e o item ativo tem fundo próprio e anel de foco.
4. **Toast com raio `lg`,** concêntrico com os botões de dentro.
5. **A lista do Select usa `appearance: base-select`** onde existe. Continua sendo o `<select>` nativo, e
   a API não muda. No toque, no alto contraste e em navegadores sem suporte, vale a lista do sistema.

## Alternativas consideradas

- **Só clarear a borda, sem sombra:** no tema claro, um menu branco sobre um cartão branco se perde.
- **Sombra sem borda (HeroUI):** no tema escuro, a camada perde o limite.
- **Desfoque do fundo (vidro):** o contraste do texto passa a depender do que está atrás.
- **Lista própria no Select:** as razões da ADR 0014 continuam valendo.

## Consequências

- `shadow` é um tipo composto do DTCG. O React Native vai precisar de conversão própria.
- Um pseudo-elemento não aceita classe: a lista do Select repete os valores de `styles/raised.css`.
- No Firefox, a lista do Select continua com o visual do sistema.
- O campo fechado mantém a borda de 3:1 (regra 4 da ADR 0011), como os demais campos.
