# 0052 — Site de documentação próprio

- Status: Aceita
- Data: 2027-01-01

## Contexto

O Storybook serviu para construir os componentes, mas só rodava no computador de quem desenvolve. Ele também não mostra bem
o Azio a quem está escolhendo um design system: a navegação é de ferramenta, e o visual é o dele.

## Decisão

1. **Um site nosso, em `apps/site`,** feito com os próprios componentes. Ele ocupa o lugar do Storybook.
2. **A documentação sai do código.** O exemplo, o código mostrado e o texto vêm do arquivo ao lado de cada componente, e a
   tabela de props, dos tipos e comentários. Não há uma segunda cópia para envelhecer.
3. **Vite, React e um script pequeno** geram um HTML para cada página. O conteúdo aparece antes do JavaScript, e buscadores o
   leem.
4. **Dependências só na geração das páginas:** `@mdx-js/rollup` para os guias e `shiki` para colorir o código. O `prettier` e o
   `typescript` já eram do projeto. Nada disso chega a quem usa os pacotes.
5. **Publicado no GitHub Pages a cada mudança na `main`,** por `.github/workflows/site.yml`. Só o último passo tem permissão
   para publicar, e ele não roda nada do projeto.

## Alternativas consideradas

- **Publicar o Storybook:** resolveria o acesso, não a apresentação.
- **Astro, Next.js ou um gerador de documentação:** trazem rotas, tema e busca prontos, mas também um segundo sistema visual
  para contornar e mais dependências para manter. O que precisamos cabe em poucos arquivos.
- **Publicar só junto com cada versão:** o site nunca estaria à frente do npm, mas uma correção de texto teria de esperar.

## Consequências

- O site acompanha a `main`. Entre um merge e a publicação da versão, ele pode mostrar algo que o npm ainda não tem.
- Não há controles para mudar as props ao vivo. Os exemplos mostram as variações, e a cor e o tema podem ser trocados no topo.
- Um componente ou exemplo novo precisa de um título em `src/content.ts`. Sem ele, a geração das páginas para, e a CI avisa.
