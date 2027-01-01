# Como contribuir

## Preparar o ambiente

Você precisa do Node 22.12 ou mais novo (`.nvmrc`) e do pnpm 10 (`corepack enable` usa a versão certa).

```sh
pnpm install
pnpm test:browser:install # navegadores dos testes, uma vez
pnpm site                 # site de documentação em http://localhost:4321
pnpm dev                  # Storybook em http://localhost:6006
```

## Estrutura

| Pasta                                | O que tem                                         |
| ------------------------------------ | ------------------------------------------------- |
| [`packages/tokens`](packages/tokens) | Tokens e temas, independentes de plataforma       |
| [`packages/react`](packages/react)   | Componentes; stories e testes ficam ao lado deles |
| [`apps/site`](apps/site)             | Site de documentação                              |
| [`apps/docs`](apps/docs)             | Storybook                                         |
| [`docs/adr`](docs/adr)               | Decisões de arquitetura e seus motivos            |

Leia as [decisões](docs/adr/) antes de propor uma mudança na API ou no visual. Uma decisão nova ganha um registro.

## Conferir

```sh
pnpm check         # tudo que a CI verifica; rode antes de abrir um PR
pnpm test          # só os testes unitários
pnpm test:browser  # só os testes em Chromium, Firefox e WebKit
pnpm test:coverage # relatório de cobertura
pnpm check:size    # peso dos componentes; rode `pnpm build` antes
```

A CI também testa com o React 19.0, a versão mínima. Se um componente passar do limite de peso por um bom motivo,
aumente o limite no mesmo commit.

## Registrar a mudança

Mudança que afeta quem usa os pacotes leva um registro: `pnpm changeset` pergunta o tipo e pede o texto do
histórico. Os dois pacotes têm sempre a mesma versão. Em `0.x`, uma mudança que quebra é `minor`.

## Enviar

Abra um PR para a `main`. A CI repete o `pnpm check`. Depois do merge, o site é publicado sozinho.

- **Em inglês:** código, comentários, testes, mensagens de commit, nome da branch e texto do PR.
- **Em português:** documentação, decisões, stories e o texto do histórico.

## Publicar

Só a mantenedora publica.

1. Em uma branch, rode `pnpm changeset version`, confira os `CHANGELOG.md` e abra um PR.
2. Depois do merge, no GitHub, em **Actions → Publicar no npm**, clique em **Run workflow**.
3. No npm, em **Staged Packages**, nas configurações da conta, aprove `@azio-ui/tokens` e depois
   `@azio-ui/react`.

Se só um dos pacotes chegar à área de espera, rejeite-o no npm antes de rodar de novo.
