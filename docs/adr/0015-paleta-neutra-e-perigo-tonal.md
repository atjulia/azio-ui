# 0015 — Paleta neutra e ação de perigo tonal

- Status: Aceita
- Data: 2026-12-23

## Contexto

Na primeira versão da Camada neutra (ADR 0011), os cinzas tinham matiz azulado, o tema escuro tinha
pouca separação entre os planos e o botão de perigo era um bloco vermelho sólido, mais forte na tela
do que a ação principal. A referência pedida para o perigo é o botão "Destructive" do shadcn/ui:
fundo tingido e texto vermelho.

## Decisão

Refina a ADR 0011, sem mudar as quatro regras dela.

1. **Cinzas quase sem matiz.** As escalas `neutral`, `blue` e `red` foram geradas em OKLCH. No
   escuro, a página é quase preta (`neutral.950`) e os planos sobem em passos: `surface`, `subtle`,
   `bg.neutral`.
2. **Perigo é tonal.** `color.bg.danger` é um fundo tingido e `color.text.onDanger` é vermelho:
   rosa-claro com vermelho no claro, vinho com coral no escuro. O item de perigo do Menu usa o mesmo
   par quando está em foco.
3. **O Storybook usa os tokens do Azio.** A interface e as páginas de documentação seguem o tema da
   barra e leem as cores de `@azio-ui/tokens`, para que os componentes sejam avaliados sobre o fundo
   real.

O contraste mínimo continua o mesmo: 4,5:1 em texto e 3:1 em contorno de controle, verificado nos
testes de tokens em todos os estados.

## Alternativas consideradas

- **Perigo sólido:** chama mais atenção, mas compete com a ação principal e pesa no tema escuro.
- **Perigo só com contorno:** discreto demais para confirmar uma exclusão.
- **Fundo translúcido, como no shadcn:** adapta-se a qualquer superfície, mas o contraste passa a
  depender do que está atrás e não pode ser garantido no token.

## Consequências

- `color.text.onDanger` não é mais branco. Quem sobrescrever `color.bg.danger` com uma cor sólida
  precisa sobrescrever também `color.text.onDanger`.
- A ação de perigo tem menos peso visual. O texto do botão e a confirmação em Dialog ficam
  responsáveis por comunicar a gravidade.
