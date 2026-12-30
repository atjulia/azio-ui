# 0034 — Separador, abas em pílula e imagem no cartão

- Status: Aceita
- Data: 2026-12-30

## Contexto

Comparamos o Azio com a lista atual do shadcn. `Tooltip`, `Tabs` e `Card` já existiam; faltavam o separador, um
grupo de abas compacto e uma forma de levar a imagem até a borda do cartão.

## Decisão

1. **`Separator` sem texto é um `separator`; com texto, não.** O leitor de tela ignora o que está dentro desse papel,
   e o "ou" se perderia. `decorative` tira a linha da leitura quando títulos ou links já separam.
2. **`TabList variant="pill"` marca a aba com contorno, não só com tom.** O branco sobre o cinza não tem contraste
   para indicar a escolha sozinho (WCAG 1.4.11, ADR 0011).
3. **A pílula troca a visualização de um trecho; a linha, as seções de uma página.** Para escolher um valor em um
   formulário, continua `RadioGroup variant="segmented"`.
4. **`CardMedia` avança até a borda pelo topo ou por baixo, conforme a posição.** A proporção vem de `aspectRatio`, em
   `style`, sem prop nova.
5. **Sem `CardContent`.** O conteúdo vai direto no `Card`, que já dá o espaço.

## Alternativas consideradas

- **`<hr>` no `Separator`:** não aceita texto dentro, e o tipo da `ref` mudaria com o conteúdo.
- **Nome `Divider`:** `separator` é o termo da WAI-ARIA e já aparece em `MenuSeparator`.
- **Sombra na aba escolhida, como no shadcn:** a sombra é só do que flutua (ADR 0022).

## Consequências

- `Tab` agora alinha ícone, texto e contagem com `gap`: um espaço escrito entre eles não aparece mais.
- O `Separator` não tem margem. Vertical, só aparece em um contêiner `flex` ou `grid`.
