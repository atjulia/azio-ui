# 0032 — Dependências protegidas, limite de tamanho e React mínimo na CI

- Status: Aceita
- Data: 2026-12-29

## Contexto

O pacote é público. Uma dependência de desenvolvimento ou uma ação da CI comprometida poderia chegar a quem o
usa. Além disso, dois compromissos não eram verificados: funcionar no React 19.0 e continuar leve.

## Decisão

1. **As ações da CI são fixadas pelo commit,** com a versão em comentário. Uma etiqueta como `v7` pode passar a
   apontar para outro código.
2. **O pnpm recusa versões publicadas há menos de 3 dias** (`minimumReleaseAge`). Versões comprometidas costumam
   ser descobertas e removidas em horas.
3. **A CI repete os testes unitários e os do Chromium com o React 19.0.0,** a menor versão aceita em
   `peerDependencies`. O resto do projeto usa a mais nova.
4. **`pnpm check:size` limita o tamanho** de alguns componentes, do pacote inteiro e do CSS, comprimidos. Os
   limites têm cerca de 10% de folga e ficam em `packages/react/scripts/check-size.ts`.

## Alternativas consideradas

- **`size-limit`:** mais uma dependência para o que o Vite e o Node já fazem em poucas linhas.
- **Limite para todos os componentes:** muitos números para manter. Os escolhidos são os maiores e o `Button`, que
  denuncia quando importar um componente passa a trazer outros.
- **React 19.0 nos três navegadores:** triplica o tempo. O que muda entre versões do React não depende do
  navegador.

## Consequências

- Atualizar uma ação é trocar o commit e o comentário. Nada avisa que há versão nova.
- Uma correção urgente de segurança com menos de 3 dias precisa de exceção em `minimumReleaseAgeExclude`.
- Passar do limite de tamanho não é proibido: aumente-o no mesmo commit, para o crescimento ser uma decisão.
- Ao mudar a versão mínima do React, mude também a da CI.
