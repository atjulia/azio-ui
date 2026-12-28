# 0023 — Ícones: Lucide sugerido, sem dependência

- Status: Aceita
- Data: 2026-12-28

## Contexto

Os exemplos usavam SVGs escritos à mão, e não havia orientação para quem consome o Azio. Os componentes
já aceitam qualquer ícone como conteúdo.

## Decisão

1. **`@azio-ui/react` não depende de biblioteca de ícones.** Os poucos ícones internos (status, fechar,
   setas) continuam sendo SVGs do próprio pacote.
2. **O Lucide é a sugestão oficial.** É o que os exemplos usam, com `lucide-react` só em
   `devDependencies`. Licença ISC, um módulo por ícone, e ícones decorativos já ocultos do leitor de tela.
3. **Tamanho de 16 px e traço de 1,5 px,** definidos com `LucideProvider` na raiz da aplicação. As regras
   de uso estão em Foundations/Ícones, no Storybook.

## Alternativas consideradas

- **Lucide como dependência do pacote:** imporia a escolha a todos por causa de meia dúzia de desenhos.
- **Pacote `@azio-ui/icons`:** mais uma peça para manter. Faz sentido quando houver ícones próprios da
  marca.
- **Prop `icon` nos componentes:** a composição já resolve, inclusive a posição.

## Consequências

- Quem preferir outra biblioteca ajusta tamanho e traço por conta própria.
- Os ícones internos podem diferir um pouco dos do Lucide no desenho.
